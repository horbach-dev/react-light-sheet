import { useEffect, useState } from "react"

const debounce = (fn: Function, delay: number) => {
  let timeout: number | undefined = undefined
  return () => {
    timeout && clearTimeout(timeout)
    timeout = setTimeout(fn, delay)
  }
}

export const useWindowHeight = () => {
  const [height, setHeight] = useState(window.innerHeight);

  useEffect(() => {
    const callback = debounce(() => {
      setHeight(window.innerHeight)
    }, 200)

    window.addEventListener("resize", callback)
    return () => window.removeEventListener("resize", callback)
  }, [])

  return height
}
