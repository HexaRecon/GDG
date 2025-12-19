'use server';

/**
 * @fileOverview Implements a Genkit flow to generate an integrated API explorer for testing generated API endpoints.
 *
 * - generateApiExplorer - A function that generates the API explorer.
 * - ApiExplorerInput - The input type for the generateApiExplorer function.
 * - ApiExplorerOutput - The return type for the generateApiExplorer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ApiExplorerInputSchema = z.object({
  apiDefinition: z
    .string()
    .describe('The API definition in OpenAPI (Swagger) format.'),
});
export type ApiExplorerInput = z.infer<typeof ApiExplorerInputSchema>;

const ApiExplorerOutputSchema = z.object({
  explorerCode: z
    .string()
    .describe(
      'The code for the integrated API explorer, likely an HTML/JS application that renders the API definition.'
    ),
});
export type ApiExplorerOutput = z.infer<typeof ApiExplorerOutputSchema>;

export async function generateApiExplorer(input: ApiExplorerInput): Promise<ApiExplorerOutput> {
  return generateApiExplorerFlow(input);
}

const apiExplorerPrompt = ai.definePrompt({
  name: 'apiExplorerPrompt',
  input: {schema: ApiExplorerInputSchema},
  output: {schema: ApiExplorerOutputSchema},
  prompt: `You are an expert API documentation and explorer generator.

  Given the following OpenAPI definition, generate an HTML page with Javascript that uses Swagger UI or a similar library to create an interactive API explorer. The explorer should allow users to test the API endpoints defined in the OpenAPI definition.

  OpenAPI Definition:
  \`\`\`json
  {{{apiDefinition}}}
  \`\`\`

  Return only the full HTML code, including <head> and <body> tags.
  `,
});

const generateApiExplorerFlow = ai.defineFlow(
  {
    name: 'generateApiExplorerFlow',
    inputSchema: ApiExplorerInputSchema,
    outputSchema: ApiExplorerOutputSchema,
  },
  async input => {
    const {output} = await apiExplorerPrompt(input);
    return output!;
  }
);
