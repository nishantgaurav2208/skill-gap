const puppeteer = require('puppeteer'); 
(async () => { 
    try { 
        const browser = await puppeteer.launch(); 
        await browser.close(); 
        console.log('success'); 
    } catch (e) { 
        console.error('ERROR:', e); 
    } 
})();
