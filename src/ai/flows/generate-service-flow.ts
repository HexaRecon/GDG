'use server';

/**
 * @fileOverview Converts a natural language prompt into a structured JSON service blueprint.
 *
 * - generateService - A function that handles the conversion process.
 * - GenerateServiceInput - The input type for the generateService function.
 * - GenerateServiceOutput - The return type for the generateService function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateServiceInputSchema = z.object({
  prompt: z.string().describe('A natural language prompt describing the application.'),
});
export type GenerateServiceInput = z.infer<typeof GenerateServiceInputSchema>;

const GenerateServiceOutputSchema = z.object({
  backendCode: z.string().describe('The generated backend code (e.g., Node.js/Express).'),
  frontendCode: z.string().describe('The generated frontend code (e.g., React).'),
  documentation: z.string().describe('The generated documentation.'),
});
export type GenerateServiceOutput = z.infer<typeof GenerateServiceOutputSchema>;

export async function generateService(input: GenerateServiceInput): Promise<GenerateServiceOutput> {
  return generateServiceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateServicePrompt',
  input: {schema: GenerateServiceInputSchema},
  output: {schema: GenerateServiceOutputSchema},
  prompt: `You are an expert code generator. Based on the user's prompt, generate the necessary code files for a simple web service.

  Prompt: {{prompt}}

  Generate the following:
  1.  **backendCode**: A simple Node.js Express server in a single 'index.js' file. It should have one API endpoint that returns a JSON message related to the prompt.
  2.  **frontendCode**: A simple React component in a single 'App.js' file that fetches data from the backend endpoint and displays it.
  3.  **documentation**: A brief README.md in Markdown format explaining what the service does and how to run it.
  `,
});

const generateServiceFlow = ai.defineFlow(
  {
    name: 'generateServiceFlow',
    inputSchema: GenerateServiceInputSchema,
    outputSchema: GenerateServiceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
