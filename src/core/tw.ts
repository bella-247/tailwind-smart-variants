import { twMerge } from "tailwind-merge";
import { getConfig } from "../config/config";
import { logDebug } from "../debug/debug";
import type { Condition, DebugSource } from "../types/types";

function processTw(base: string, conditions: Condition[], isDebugCall: boolean): string {
  const sources: DebugSource[] = [{ type: 'base', value: base }];
  const allClasses: string[] = [base];
  
  for (let i = 0; i < conditions.length; i++) {
    const condition = conditions[i];
    const [bool, trueClass, falseClass] = condition;
    
    if (bool) {
      allClasses.push(trueClass);
      sources.push({ 
        type: 'condition', 
        index: i, 
        condition: true, 
        value: trueClass 
      });
    } else if (falseClass !== undefined) {
      // TypeScript now knows falseClass exists because we checked
      allClasses.push(falseClass);
      sources.push({ 
        type: 'condition', 
        index: i, 
        condition: false, 
        value: falseClass 
      });
    } else {
      sources.push({ 
        type: 'condition', 
        index: i, 
        condition: false, 
        value: '', 
        skipped: true 
      });
    }
  }
  
  const result = twMerge(...allClasses);
  
  const config = getConfig();
  const shouldDebug = isDebugCall || config.debug;
  
  if (shouldDebug) {
    logDebug({ result, base, sources, level: config.level });
  }
  
  return result;
}

export function tw(base: string, ...conditions: Condition[]): string {
  return processTw(base, conditions, false);
}

tw.debug = function(base: string, ...conditions: Condition[]): string {
  return processTw(base, conditions, true);
};