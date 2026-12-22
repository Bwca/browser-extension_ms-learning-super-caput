# Third-party notices

Pumpkin Head includes the following third-party components baked directly into
`content.js` (no network requests at runtime).

## pico.js

- **Component:** `pico.js` (face detection library, ~200 lines of JavaScript)
- **Source:** https://github.com/nenadmarkus/picojs (`pico.js`)
- **Used in:** `content.js` (functions `pico.unpack_cascade`, `pico.run_cascade`,
  `pico.cluster_detections`)
- **License:** MIT
- **Copyright:** Copyright (c) 2013 Nenad Markus

## pico facefinder cascade

- **Component:** `facefinder` pre-trained cascade (binary, embedded as base64
  `FACEFINDER_B64` in `content.js`)
- **Source:** https://github.com/nenadmarkus/pico
  (`rnt/cascades/facefinder`, commit `c2e81f9d23cc11d1a612fd21e4f9de0921a5d0d9`)
- **SHA-256:** `d8014993e7298c7b1865d1f8b855d6dbf4ec5c808bf879e2091ab6837abf90cd`
- **License:** MIT
- **Copyright:** Copyright (c) 2013 Nenad Markus

## MIT License (applies to both components above)

```text
The MIT License

Copyright (c) 2013 Nenad Markus

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```
