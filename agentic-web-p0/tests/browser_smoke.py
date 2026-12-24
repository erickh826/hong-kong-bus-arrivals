import json, os
from playwright.sync_api import sync_playwright
base=os.environ.get('TRANSIT_TEST_URL','http://127.0.0.1:8080')
calls=[]
receipts=[]
def mock(r):
    data=r.request.post_data_json
    names=[t['function']['name'] for t in data.get('tools',[])]
    outputs=[m['content'] for m in data['messages'] if m['role']=='tool']
    receipts.extend(outputs)
    choice=None
    if 'transit_agent' in names and not outputs:
        choice=('transit_agent',{'request':'Central Exchange Squre to Stanly Market now'})
    elif 'website_resolve_route' in names and not outputs:
        choice=('website_resolve_route',{'origin':'Central Exchange Squre','destination':'Stanly Market','mode':'now'})
    elif 'website_get_arrivals' in names and len(outputs)==1:
        choice=('website_get_arrivals',{'route':'6','direction':'outbound','stop':'001032','mode':'now'})
    if choice:
        calls.append(choice[0])
        delta={'tool_calls':[{'index':0,'id':'t'+str(len(calls)),'type':'function','function':{'name':choice[0],'arguments':json.dumps(choice[1])}}]}
        finish='tool_calls'
    else:
        delta={'content':str(outputs[-1]) if outputs else 'Unexpected scripted request'}
        finish='stop'
    s='data: '+json.dumps({'model':'scripted-fixture','choices':[{'index':0,'delta':delta,'finish_reason':finish}]})+'\n\ndata: [DONE]\n\n'
    r.fulfill(status=200,content_type='text/event-stream',body=s)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME_PATH') or None,args=['--no-sandbox'])
    page=b.new_page()
    page.route('**/*',lambda r: r.continue_() if r.request.url.startswith(base+'/') else r.abort())
    page.route('**/fixture-model/chat/completions',mock)
    page.goto(base)
    page.wait_for_selector('.ns-action-list',state='attached')
    assert 'Runtime ready' in page.locator('#assistant-status').inner_text()
    assert '15 min' in page.locator('#result').inner_text()
    page.select_option('[name=scenario]','opposite');page.get_by_role('button',name='Check route').click()
    assert 'no_matches' in page.locator('#result').inner_text()
    page.select_option('[name=scenario]','failed');page.get_by_role('button',name='Check route').click()
    assert 'feed_unavailable' in page.locator('#result').inner_text()
    page.select_option('[name=mode]','future');page.get_by_role('button',name='Check route').click()
    assert 'ROUTE ONLY' in page.locator('#result').inner_text()
    assert 'get_arrivals' not in page.locator('#trace').text_content()
    page.fill('[name=destination]','Airport');page.get_by_role('button',name='Check route').click()
    assert 'Outside P0' in page.locator('#result').inner_text()
    result=page.evaluate("""async () => {
      const {Engine}=await import('./runtime/index.js');
      const engine=new Engine({originUrl:location.origin,byokKey:'not-a-real-key',routerOverride:location.origin+'/fixture-model'});
      await engine.loadTop();
      return await engine.run('Central Exchange Squre → Stanly Market, now');
    }""")
    assert calls==['transit_agent','website_resolve_route','website_get_arrivals'],calls
    assert '001032' in str(receipts) and 'synthetic_estimate' in str(receipts) and 'synthetic_scheduled' in str(receipts),receipts
    print('PASS: page UI F2, opposite only, feed failure, future route only, unsupported; runtime tool sequence:',calls)
    print('PASS: observed real tool receipts include stop and synthetic labels; model entirely intercepted.')
    b.close()

