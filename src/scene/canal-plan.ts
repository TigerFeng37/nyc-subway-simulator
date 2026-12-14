// Broadway, Lafayette and Centre read north in the street grid.
// The Manhattan Bridge service runs at a skew under Canal Street.
import {roomFrame} from './hub-plan.ts'

export const services={R23:'R',Q01:'N','639':'6',M20:'J'} as const
export const broadU=-163.337,broadV=64.622
export const broad=5.184,deep=-5.332,irt=5.221,nassau=5.241,centreGates=10.574
export const bridge=(h=deep)=>roomFrame(14.223,-2.482,h,-1.38747)
export const lex=(h=irt)=>roomFrame(-7.341,40.783,h,.02869)
export const main=(h=broad)=>roomFrame(broadU,broadV,h)
export const centre=(h=nassau)=>roomFrame(54.372,-20.661,h,-.01827)
export const transit=(id:string)=>id==='R23'?main():id==='Q01'?bridge():id==='639'?lex():centre()

export const bmtWest=81
export const bmtLexW=36,bmtLexE=-3,bmtEast=-38
export const lexNorth=-20.924,lexSouth=-61.271
export const jSouth=-8.471,jNorth=30.468,jExit=57.718
