import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, FunctionDeclaration, Type, GenerateContentResponse } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = 3000;

// Initialize GoogleGenAI client server-side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Model cascade fallback list
const MODEL_CASCADE = [
  'gemini-4-hydrogen',
  'gemini-3.1-flash-lite',
  'gemini-flash-latest',
  'gemini-4-neon',
];

// Function Declarations for Register, Edit, and Delete expenses
const registerExpenseDeclaration: FunctionDeclaration = {
  name: 'registerExpense',
  description: 'Registra un nuevo gasto en el presupuesto del usuario identificando el monto numérico, la fecha, la descripción y la categoría.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      amount: {
        type: Type.NUMBER,
        description: 'El monto numérico exacto del gasto en pesos colombianos (COP).',
      },
      date: {
        type: Type.STRING,
        description: 'La fecha del gasto en formato YYYY-MM-DD o DD/MM/YY.',
      },
      description: {
        type: Type.STRING,
        description: 'Descripción corta o concepto del gasto (ej. almuerzo, transporte, mercado, ticket).',
      },
      category: {
        type: Type.STRING,
        description: 'Categoría del gasto (ej. Alimentación, Transporte, Servicios públicos, Supermercado, Ocio, Salud, Otros).',
      },
    },
    required: ['amount', 'description', 'category'],
  },
};

const editExpenseDeclaration: FunctionDeclaration = {
  name: 'editExpense',
  description: 'Edita o actualiza un gasto existente buscando por su descripción actual y aplicando los nuevos valores (monto, categoría, descripción).',
  parameters: {
    type: Type.OBJECT,
    properties: {
      searchQuery: {
        type: Type.STRING,
        description: 'El nombre o parte de la descripción del gasto que se desea buscar y editar.',
      },
      newAmount: {
        type: Type.NUMBER,
        description: 'El nuevo monto en COP (opcional si no cambia).',
      },
      newDescription: {
        type: Type.STRING,
        description: 'La nueva descripción o concepto (opcional).',
      },
      newCategory: {
        type: Type.STRING,
        description: 'La nueva categoría (opcional).',
      },
    },
    required: ['searchQuery'],
  },
};

const deleteExpenseDeclaration: FunctionDeclaration = {
  name: 'deleteExpense',
  description: 'Elimina o borra un gasto existente buscando por su descripción o concepto en el historial del usuario.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      searchQuery: {
        type: Type.STRING,
        description: 'El nombre o descripción del gasto que se desea eliminar.',
      },
    },
    required: ['searchQuery'],
  },
};

// API Endpoint for Assistant Chat with Model Cascade Fallback & Multimodal support (Image & Audio & Full CRUD)
app.post('/api/assistant/chat', async (req, res) => {
  const { messages, currentBudget, totalExpenses, userName, currentDate, image, audio, transactions } = req.body;

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({
      error: 'API Key de Gemini no configurada en el servidor.',
      code: 'MISSING_API_KEY',
    });
  }

  let lastError: any = null;

  for (const modelName of MODEL_CASCADE) {
    try {
      console.log(`[Assistant CRUD] Intentando con el modelo: ${modelName}`);

      const resolvedUserName = userName || 'Wilson Paredes';
      const resolvedDate = currentDate || '2026-11-21';
      const availableBalance = (currentBudget || 0) - (totalExpenses || 0);

      // Format current transactions list for context
      const txListSummary = (transactions || [])
        .map((t: any) => `- [ID: ${t.id}] ${t.name}: $${t.amount} COP (${t.category}, ${t.date})`)
        .join('\n');

      const systemInstruction = `Eres un asistente virtual experto en finanzas personales, amable, breve y servicial.
Contexto Dinámico:
- Nombre del usuario: ${resolvedUserName}
- Fecha actual: ${resolvedDate}
- Presupuesto mensual: $${currentBudget || 0} COP
- Gastos totales: $${totalExpenses || 0} COP
- Saldo disponible: $${availableBalance} COP
- Gastos registrados actuales:
${txListSummary || 'Ningún gasto registrado aún.'}

Instrucciones Multimodales y de Gestión (CRUD):
1. Puedes aceptar texto, imágenes (tickets, recibos, fotos de compras) y audio (notas de voz).
2. Puedes **registrar** nuevos gastos usando 'registerExpense'.
3. Puedes **editar / actualizar** gastos existentes usando 'editExpense' cuando el usuario pida cambiar un monto o concepto.
4. Puedes **eliminar / borrar** gastos existentes usando 'deleteExpense' cuando el usuario pida borrar un gasto.
5. Si un dato no se ve, es dudoso, o falta información, PREGUNTA antes de guardar. NO inventes datos.
6. Si el archivo, imagen o audio NO tiene que ver con gastos o finanzas, indica amablemente que no puedes procesarlo.
7. Al finalizar cualquier acción, dirígete al usuario por su nombre (ej: '¡Listo, ${resolvedUserName}! He actualizado tu gasto').`;

      // Build contents parts
      const userParts: any[] = [];

      if (image && image.data && image.mimeType) {
        userParts.push({
          inlineData: {
            mimeType: image.mimeType,
            data: image.data,
          },
        });
      }

      if (audio && audio.data && audio.mimeType) {
        userParts.push({
          inlineData: {
            mimeType: audio.mimeType,
            data: audio.data,
          },
        });
      }

      const lastMessageText = messages && messages.length > 0 ? messages[messages.length - 1].content : 'Analiza esta información financiera.';
      userParts.push({ text: lastMessageText });

      const contents = (messages || []).slice(0, -1).map((m: any) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }],
      }));

      contents.push({
        role: 'user',
        parts: userParts,
      });

      const response: GenerateContentResponse = await ai.models.generateContent({
        model: modelName,
        contents,
        config: {
          systemInstruction,
          tools: [{ functionDeclarations: [registerExpenseDeclaration, editExpenseDeclaration, deleteExpenseDeclaration] }],
        },
      });

      const candidate = response.candidates?.[0];
      const parts = candidate?.content?.parts || [];

      let responseText = response.text || '';
      let functionCalls: any[] = [];

      for (const part of parts) {
        if (part.text && !responseText) {
          responseText = part.text;
        }
        if (part.functionCall) {
          functionCalls.push(part.functionCall);
        }
      }

      if (!responseText && functionCalls.length > 0) {
        responseText = `¡Listo, ${resolvedUserName}! He ejecutado la acción solicitada correctamente.`;
      }

      console.log(`[Assistant CRUD] Éxito con el modelo: ${modelName}`);
      return res.json({
        text: responseText || '¡Listo! He procesado tu solicitud.',
        functionCalls: functionCalls.length > 0 ? functionCalls : undefined,
        modelUsed: modelName,
      });

    } catch (err: any) {
      lastError = err;
      const status = err.status || err.statusCode || 500;
      const message = err.message || '';
      console.warn(`[Assistant CRUD] Falló el modelo ${modelName} con error:`, message);

      const isRecoverable =
        status === 429 ||
        status === 503 ||
        status === 404 ||
        message.includes('429') ||
        message.includes('503') ||
        message.includes('404') ||
        message.includes('RESOURCE_EXHAUSTED') ||
        message.includes('SERVICE_UNAVAILABLE') ||
        message.includes('NOT_FOUND');

      if (!isRecoverable && modelName === MODEL_CASCADE[MODEL_CASCADE.length - 1]) {
        break;
      }
    }
  }

  const status = lastError?.status || lastError?.statusCode || 500;
  const errMsg = lastError?.message || 'Error desconocido en el servidor de Gemini.';
  
  let userFriendlyError = errMsg;
  let errorCode = 'GENERAL_ERROR';

  if (status === 429 || errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED')) {
    userFriendlyError = 'He alcanzado mi límite de mensajes por ahora. Intenta de nuevo más tarde.';
    errorCode = 'QUOTA_EXCEEDED';
  } else if (status === 503 || errMsg.includes('503') || errMsg.includes('SERVICE_UNAVAILABLE')) {
    userFriendlyError = 'El asistente está muy solicitado en este momento. Por favor, intenta de nuevo en un minuto.';
    errorCode = 'HIGH_DEMAND';
  } else if (status === 404 || errMsg.includes('404') || errMsg.includes('NOT_FOUND')) {
    userFriendlyError = 'El modelo de IA no está disponible temporalmente.';
    errorCode = 'MODEL_NOT_FOUND';
  }

  console.error('[Assistant CRUD] Todos los modelos en cascada fallaron:', lastError);
  return res.status(status === 429 || status === 503 || status === 404 ? status : 500).json({
    error: userFriendlyError,
    technicalError: errMsg,
    code: errorCode,
  });
});

async function startServer() {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] Servidor ejecutándose en http://localhost:${PORT}`);
  });
}

startServer();
