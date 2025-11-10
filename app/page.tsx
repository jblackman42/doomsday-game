"use client";

import { useState, useMemo } from "react";
// import { formatDateWithOrdinal } from "./util";
import { formatDateWithOrdinal, cn, isLeapYear, getOrdinalSuffix } from "./lib/utils";
import { toast } from "sonner"

interface DoomsdayGuess {
  date: Date;
  guess: string;
  isCorrect: boolean;
  timestamp: number;
}


class DoomsdayGuesser {
  public date: Date;
  public guesses: DoomsdayGuess[];

  constructor() {
    this.date = this.getNewDate();
    this.guesses = [];
  }

  getNewDate() {
    const minDate = new Date(1900, 0, 1);
    const maxDate = new Date(2099, 11, 31);
    const randomTimestamp = Math.floor(Math.random() * (maxDate.getTime() - minDate.getTime() + 1)) + minDate.getTime();
    this.date = new Date(randomTimestamp);
    return this.date;
  }

  guess(day: string) {
    const isCorrect = this.date.toLocaleDateString('en-US', { weekday: 'long' }) === day;
    this.guesses.push({ date: this.date, guess: day, isCorrect: isCorrect, timestamp: Date.now() });

    return isCorrect;
  }

  getCurrentYear() {
    return this.date.getFullYear();
  }

  getCurrentMonth() {
    return this.date.toLocaleDateString('en-US', { month: 'long' });
  }

  getMonthDoomsday(month: number) {
    if (isLeapYear(this.date.getFullYear()) && month === 1) {
      return 29;
    }

    switch (month) {
      case 0:
        return 31;
      case 1:
        return 28;
      case 2:
        return 7;
      case 3:
        return 4;
      case 4:
        return 9;
      case 5:
        return 6;
      case 6:
        return 11;
      case 7:
        return 8;
      case 8:
        return 5;
      case 9:
        return 10;
      case 10:
        return 7;
      case 11:
        return 12;
    }
  }
}



export default function Home() {
  const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const [active, setActive] = useState(false);
  const doomsdayGuesser = useMemo(() => active ? new DoomsdayGuesser() : null, [active]);

  const [showResponseModal, setShowResponseModal] = useState(false);
  const [responseModalMessage, setResponseModalMessage] = useState("");

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const yearDoomsday = useMemo(() => doomsdayGuesser && doomsdayGuesser?.date ? new Date(doomsdayGuesser.date.getFullYear(), 11, 12).toLocaleDateString('en-US', { weekday: 'long' }) : "", [doomsdayGuesser, doomsdayGuesser?.date]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const monthDoomsday = useMemo(() => doomsdayGuesser && doomsdayGuesser?.date ? doomsdayGuesser.getMonthDoomsday(doomsdayGuesser.date.getMonth()) : "", [doomsdayGuesser, doomsdayGuesser?.date]);

  const handleGuess = (day: string) => {
    const isCorrect = doomsdayGuesser?.guess(day);
    setResponseModalMessage(isCorrect ? "Correct!" : "Incorrect!");
    setShowResponseModal(true);
    setTimeout(() => {
      doomsdayGuesser?.getNewDate();
      setResponseModalMessage("");
      setShowResponseModal(false);
    }, 1000);
  }

  return (
    <div className="flex flex-col items-center h-dvh">

      <div className={cn(
        "fixed inset-0 grid place-items-center bg-background-secondary z-10 transition-opacity duration-300",
        showResponseModal ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      )}>
        <h1 className="text-6xl w-full font-bold bg-primary p-8 text-center text-foreground">{responseModalMessage}</h1>
      </div>

      <div className="grid place-items-center w-full bg-background-secondary border-y border-primary">
        <h1 className="text-2xl md:text-4xl font-bold text-foreground m-4">Doomsday Weekday Test</h1>
      </div>

      {active && doomsdayGuesser && <div className="flex gap-2 mt-2">
        <button
          className="bg-background-secondary text-foreground font-bold rounded-md p-1 px-4 border-2 border-primary cursor-pointer active:bg-primary"
          onClick={() => toast.info(`The Doomsday for ${doomsdayGuesser.date.getFullYear()} is ${yearDoomsday}`)}
        >Year Hint</button>
        <button
          className="bg-background-secondary text-foreground font-bold rounded-md p-1 px-4 border-2 border-primary cursor-pointer active:bg-primary"
          onClick={() => toast.info(`The Doomsday for ${doomsdayGuesser.getCurrentMonth()} is the ${monthDoomsday}${getOrdinalSuffix(monthDoomsday as number)}`)}
        >Month Hint</button>
      </div>}

      <div className="h-full w-full p-8 flex flex-col justify-center items-center gap-8">
        {active && doomsdayGuesser ? (
          <>
            <h1 className="text-4xl text-primary font-bold">{formatDateWithOrdinal(doomsdayGuesser.date)}</h1>

            <div className="flex flex-col gap-2 w-full">
              {daysOfWeek.map((day) => (
                <button key={day} className="weekday-button text-foreground text-xl font-bold p-2 rounded-md border-2 border-primary cursor-pointer" onClick={() => handleGuess(day)}>
                  {day}
                </button>
              ))}
            </div>
          
            {/* {doomsdayGuesser.guesses.length > 0 && ( */}
              <div className="flex w-full h-2 rounded-full overflow-hidden gap-[2px] outline outline-primary outline-offset-2">
                {doomsdayGuesser.guesses.map((guess) => (
                  <div key={guess.timestamp} className={cn("w-full", guess.isCorrect ? "bg-primary" : "bg-background-secondary")}></div>
                ))}
              </div>
            {/* )} */}
          </>
        )
        : (
          <button className="bg-background-secondary text-foreground font-bold rounded-md p-4 border-2 border-primary cursor-pointer" onClick={() => setActive(true)}>Begin Doomsday</button>
        )}
        
      </div>
    </div>
  );
}
