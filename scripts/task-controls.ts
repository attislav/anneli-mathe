import assert from "node:assert/strict";
import {isValidElement,type ReactNode} from "react";

type Props={children?:ReactNode;"aria-label"?:string; disabled?:boolean;onClick?:()=>void;
  onChange?:(event:{target:{value:string}})=>void};
function all(node:ReactNode):Props[]{
  if(Array.isArray(node))return node.flatMap(all);
  if(!isValidElement<Props>(node))return [];
  return [node.props,...all(node.props.children)];
}
function buttonText(node:ReactNode):string{
  if(typeof node==="string"||typeof node==="number")return String(node);
  if(Array.isArray(node))return node.map(buttonText).join("");
  return isValidElement<Props>(node)?buttonText(node.props.children):"";
}
/** Bedient die tatsächlich von der Aufgabenkomponente gerenderten Eingaben. */
export function taskControls(view:ReactNode){
  const controls=all(view);
  return {
    tap(text:string){
      const button=controls.find(p=>p.onClick&&(buttonText(p.children)===text||p["aria-label"]===text));
      assert.ok(button?.onClick&&!button.disabled,`Schaltfläche „${text}“ muss bedienbar sein`);
      button.onClick();
    },
    enter(label:string,value:string){
      const field=controls.find(p=>p["aria-label"]===label&&p.onChange);
      assert.ok(field?.onChange&&!field.disabled,`Eingabe „${label}“ muss bedienbar sein`);
      field.onChange({target:{value}});
    }
  };
}
