'use server';

/**
 * @fileOverview Converts a natural language prompt into a structured JSON service blueprint.
 *
 * - promptToBlueprint - A function that handles the conversion process.
 * - PromptToBlueprintInput - The input type for the promptToBlueprint function.
 * - PromptToBlueprintOutput - The return type for the promptToBlueprint function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PromptToBlueprintInputSchema = z.object({
  prompt: z.string().describe('A natural language prompt describing the application.'),
});
export type PromptToBlueprintInput = z.infer<typeof PromptToBlueprintInputSchema>;

const PromptToBlueprintOutputSchema = z.object({
  blueprint: z.string().describe('A structured JSON service blueprint.'),
});
export type PromptToBlueprintOutput = z.infer<typeof PromptToBlueprintOutputSchema>;

export async function promptToBlueprint(input: PromptToBlueprintInput): Promise<PromptToBlueprintOutput> {
  return promptToBlueprintFlow(input);
}

const prompt = ai.definePrompt({
  name: 'promptToBlueprintPrompt',
  input: {schema: PromptToBlueprintInputSchema},
  output: {schema: PromptToBlueprintOutputSchema},
  prompt: `You are an AI architect that converts natural language prompts into structured JSON service blueprints.

  Given the following prompt:
  {{prompt}}

  Return a JSON service blueprint that defines the application's architecture, backend, frontend, and deployment details. The blueprint should include backend framework, database schema, API endpoints, frontend layout, authentication requirements, deployment strategy, and monitoring configuration.
  Ensure the JSON is valid and parsable.
  `,
});

const promptToBlueprintFlow = ai.defineFlow(
  {
    name: 'promptToBlueprintFlow',
    inputSchema: PromptToBlueprintInputSchema,
    outputSchema: PromptToBlueprintOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return {
      blueprint: output!.blueprint
    };
  }
);
