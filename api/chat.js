// This file will live in a folder named 'api' in your project.
// It acts as a secure backend that runs on the hosting platform (like Vercel or Netlify).

// Import the Google Generative AI SDK
// The 'require' syntax is used here because this runs in a Node.js environment on the server.
const { GoogleGenerativeAI } = require('@google/generative-ai');

// The main handler function for the serverless endpoint
// `request` holds the data sent from our frontend.
// `response` is used to send data back to our frontend.
module.exports = async (request, response) => {
  // We only want to handle POST requests to this endpoint
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method Not Allowed' });
  }

  // 1. SECURELY get the API key from environment variables
  // This is the most important part for security.
  // The hosting platform (Vercel/Netlify) injects this value from its settings.
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return response.status(500).json({ error: 'API key not configured.' });
  }

  // 2. Initialize the Google AI client with the secure key
  const genAI = new GoogleGenerativeAI(apiKey);

  try {
    // 3. Get the user's message (prompt) from the request body
    const { prompt } = request.body;
    if (!prompt) {
      return response.status(400).json({ error: 'Prompt is required.' });
    }

    // 4. Call the Gemini API
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    const result = await model.generateContent(prompt);
    const apiResponse = await result.response;
    const text = apiResponse.text();

    // 5. Send the AI's response back to the frontend
    response.status(200).json({ response: text });

  } catch (error) {
    console.error('Error in serverless function:', error);
    response.status(500).json({ error: 'Failed to generate content from AI.' });
  }
};
