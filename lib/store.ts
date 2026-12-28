"use client";
import {useEffect,useState} from "react";
export function useStored<T>(key:string,init:T){
  const [v,set]=useState<T>(init),[ready,setReady]=useState(false);
  useEffect(()=>{try{const s=localStorage.getItem(key);if(s)set(JSON.parse(s))}catch{}setReady(true)},[key]);
  useEffect(()=>{if(ready)localStorage.setItem(key,JSON.stringify(v))},[key,v,ready]);
  return [v,set] as const;
}
