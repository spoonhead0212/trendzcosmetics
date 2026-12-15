'use client'
import { useEffect, useState } from "react";

export function useSwitch() {
  const [move, setMove] = useState<string>('signIn')

  const signIn = () => {
    setMove('signIn')
  }

  const register = () => {
    setMove('register')
  }

  return {move, signIn, register}
}

export function useToggle() {
  const [toggle, setToggle] = useState<boolean>(false)

  const toggleOn = () => {
    setToggle(true)
  }

  const toggleOff = () => {
    setToggle(false)
  }

  const toggleFlip = () => {
    setToggle(prev => !prev)
  }

  return {toggle, toggleOn, toggleOff, toggleFlip}
}

export function useDebounce<T>(value: T, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => clearTimeout(handler)
  }, [value, delay])

  return debouncedValue
}