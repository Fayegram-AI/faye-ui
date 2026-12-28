/// <reference types="@figma/plugin-typings" />
import { exportFigmaVariables, readFigmaVariables, type FigmaPlan } from '@fayegram-ai/faye-ui/devtools/figma';
// Check the Figma API types without writing to a document.
declare const plan: FigmaPlan;
void (() => exportFigmaVariables(plan, figma.variables));
void (() => readFigmaVariables(figma.variables, 'collection-id'));
