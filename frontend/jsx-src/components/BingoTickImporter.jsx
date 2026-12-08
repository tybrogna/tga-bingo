const yearDiv = document.documentElement.dataset.year

import correct1 from `../img/correct1.png`
import close1 from `../img/close1.png`
import bingo1 from `../img/bingo1.png`
import correct2 from `../img/correct2.png`
import close2 from `../img/close2.png`
import bingo2 from `../img/bingo2.png`

let correct, close, bingo, prev

if (yearDiv == 1) {
    correct = correct1
    close = close1
    bingo = bingo1
    // prev = 
} else if (yearDiv == 2) {
    correct = correct2
    close = close2
    bingo = bingo2
    prev = correct1
}

export const TickImgs = {
    Correct: correct,
    Close: close,
    Bingo: bingo,
    Prev: prev
}
