'use server';

/**
 * @fileOverview Automatically generates human-readable documentation for generated services.
 *
 * - generateDocumentation - A function that generates documentation for a service.
 * - GenerateDocumentationInput - The input type for the generateDocumentation function.
 * - GenerateDocumentationOutput - The return type for the generateDocumentation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDocumentationInputSchema = z.object({
  serviceBlueprint: z
    .string()
    .describe('A JSON blueprint that describes the structure of a service.'),
  code: z.string().describe('The source code of the service.'),
});
export type GenerateDocumentationInput = z.infer<typeof GenerateDocumentationInputSchema>;

const GenerateDocumentationOutputSchema = z.object({
  documentation: z.string().describe('Human-readable documentation for the service.'),
});
export type GenerateDocumentationOutput = z.infer<typeof GenerateDocumentationOutputSchema>;

export async function generateDocumentation(
  input: GenerateDocumentationInput
): Promise<GenerateDocumentationOutput> {
  return generateDocumentationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDocumentationPrompt',
  input: {schema: GenerateDocumentationInputSchema},
  output: {schema: GenerateDocumentationOutputSchema},
  prompt: `You are an expert documentation writer specializing in explaining complex software systems in simple terms.

  Given the service blueprint and source code, generate human-readable documentation that explains the service's architecture, API endpoints, data models, and usage.

  Service Blueprint:
  ```json
  {{{serviceBlueprint}}}
  ```

  Source Code:
  ```
  {{{code}}}
  ```

  Documentation:`,
});

const generateDocumentationFlow = ai.defineFlow(
  {
    name: 'generateDocumentationFlow',
    inputSchema: GenerateDocumentationInputSchema,
    outputSchema: GenerateDocumentationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
