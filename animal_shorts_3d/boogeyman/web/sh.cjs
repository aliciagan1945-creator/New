(async()=>{const o=await require('./open.cjs')(200);console.log(JSON.stringify(await o.p.evaluate(()=>shots())));await o.close()})()
