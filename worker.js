// Each run gets a separate interpreter and disposable in-memory filesystem.
importScripts('./lib/python/pyodide.js')
self.onmessage = async ({data}) => {
  const {code, tests} = typeof data==='string' ? {code:data} : data
  try {
    const home = new URL('./lib/python/', self.location.href).href
    const py = await loadPyodide({indexURL:home})
    if (/\bnumpy\b/.test(code)) await py.loadPackage("numpy")
    const lines = []
    const batched = s => { if (lines.length < 500) lines.push(s.slice(0,3000)) }
    py.setStdout({batched})
    py.setStderr({batched})
    await py.runPythonAsync(code)
    let passed
    if (tests) {
      py.globals.set('_test_json',JSON.stringify(tests))
      passed = py.runPython(`
import math, json

def _equal(value, expected):
    if hasattr(value, 'tolist'):
        value = value.tolist()
    if isinstance(expected, list):
        return (isinstance(value, (list,tuple)) and len(value)==len(expected)
                and all(_equal(x,y) for x,y in zip(value,expected)))
    if isinstance(expected, dict):
        return (isinstance(value, dict) and expected.keys()==value.keys()
                and all(_equal(value[k],v) for k,v in expected.items()))
    if type(expected) in (float,int):
        return type(value) in (float,int) and math.isclose(value,expected,rel_tol=1e-5,abs_tol=1e-5)
    return type(expected) is type(value) and expected==value

def _check_cases():
    cases = json.loads(_test_json)
    count = 0
    for i, (args, expected) in enumerate(cases, 1):
        label = f'用例 {i}'
        try:
            value = solve(*args)
            if _equal(value, expected):
                count += 1
                print(label, '✓')
            else:
                print(label, f'返回 {value!r}，期望 {expected!r}')
        except Exception as exc:
            print(label, type(exc).__name__, str(exc))
    print(f'通过 {count} / {len(cases)}')
    return count == len(cases)
_check_cases()
`)
    }
    postMessage({output:lines.join('\n') || '运行结束，没有打印内容。',passed})
  } catch(e) { postMessage({error:String(e)}) }
}
