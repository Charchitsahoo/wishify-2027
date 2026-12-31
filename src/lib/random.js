export const random = (min, max) => min + Math.random() * (max - min)

export const pick = (list) => list[Math.floor(Math.random() * list.length)]
