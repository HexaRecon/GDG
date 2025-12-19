'use server';

/**
 * @fileOverview Implements a multi-agent code generation flow based on a service blueprint.
 *
 * - multiAgentCodeGeneration - A function that orchestrates the code generation process using multiple AI agents.
 * - MultiAgentCodeGenerationInput - The input type for the multiAgentCodeGeneration function, representing the service blueprint.
 * - MultiAgentCodeGenerationOutput - The return type for the multiAgentCodeGeneration function, containing the generated code and documentation.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define schemas for input and output
const MultiAgentCodeGenerationInputSchema = z.object({
  blueprint: z.string().describe('A JSON string representing the service blueprint.'),
});

export type MultiAgentCodeGenerationInput = z.infer<typeof MultiAgentCodeGenerationInputSchema>;

const MultiAgentCodeGenerationOutputSchema = z.object({
  backendCode: z.string().describe('The generated backend code.'),
  frontendCode: z.string().describe('The generated frontend code.'),
  devopsConfig: z.string().describe('The generated DevOps configuration.'),
  monitoringConfig: z.string().describe('The generated monitoring configuration.'),
  documentation: z.string().describe('The generated documentation.'),
});

export type MultiAgentCodeGenerationOutput = z.infer<typeof MultiAgentCodeGenerationOutputSchema>;

// Define the main function that will be called
export async function multiAgentCodeGeneration(input: MultiAgentCodeGenerationInput): Promise<MultiAgentCodeGenerationOutput> {
  return multiAgentCodeGenerationFlow(input);
}

// Define the prompt for the backend agent
const backendAgentPrompt = ai.definePrompt({
  name: 'backendAgentPrompt',
  input: {schema: MultiAgentCodeGenerationInputSchema},
  output: {schema: z.string().describe('The generated backend code.')},
  prompt: `You are an expert backend code generator. Based on the service blueprint, generate the backend code.
Service Blueprint: {{{blueprint}}}`,
});

// Define the prompt for the frontend agent
const frontendAgentPrompt = ai.definePrompt({
  name: 'frontendAgentPrompt',
  input: {schema: MultiAgentCodeGenerationInputSchema},
  output: {schema: z.string().describe('The generated frontend code.')},
  prompt: `You are an expert frontend code generator. Based on the service blueprint, generate the frontend code.
Service Blueprint: {{{blueprint}}}`,
});

// Define the prompt for the DevOps agent
const devopsAgentPrompt = ai.definePrompt({
  name: 'devopsAgentPrompt',
  input: {schema: MultiAgentCodeGenerationInputSchema},
  output: {schema: z.string().describe('The generated DevOps configuration.')},
  prompt: `You are an expert DevOps configuration generator. Based on the service blueprint, generate the DevOps configuration.
Service Blueprint: {{{blueprint}}}`,
});

// Define the prompt for the monitoring agent
const monitoringAgentPrompt = ai.definePrompt({
  name: 'monitoringAgentPrompt',
  input: {schema: MultiAgentCodeGenerationInputSchema},
  output: {schema: z.string().describe('The generated monitoring configuration.')},
  prompt: `You are an expert monitoring configuration generator. Based on the service blueprint, generate the monitoring configuration.
Service Blueprint: {{{blueprint}}}`,
});

// Define the prompt for the documentation agent
const documentationAgentPrompt = ai.definePrompt({
  name: 'documentationAgentPrompt',
  input: {schema: MultiAgentCodeGenerationInputSchema},
  output: {schema: z.string().describe('The generated documentation.')},
  prompt: `You are an expert documentation generator. Based on the service blueprint, generate the documentation.
Service Blueprint: {{{blueprint}}}`,
});

// Define the flow
const multiAgentCodeGenerationFlow = ai.defineFlow(
  {
    name: 'multiAgentCodeGenerationFlow',
    inputSchema: MultiAgentCodeGenerationInputSchema,
    outputSchema: MultiAgentCodeGenerationOutputSchema,
  },
  async input => {
    // Call the agents in parallel
    const [backendCodeResult, frontendCodeResult, devopsConfigResult, monitoringConfigResult, documentationResult] = await Promise.all([
      backendAgentPrompt(input),
      frontendAgentPrompt(input),
      devopsAgentPrompt(input),
      monitoringAgentPrompt(input),
      documentationAgentPrompt(input),
    ]);

    // Return the results
    return {
      backendCode: backendCodeResult.output!,
      frontendCode: frontendCodeResult.output!,
      devopsConfig: devopsConfigResult.output!,
      monitoringConfig: monitoringConfigResult.output!,
      documentation: documentationResult.output!,
    };
  }
);
