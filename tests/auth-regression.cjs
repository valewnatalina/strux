'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

// Execute the real portal functions/handlers, not copied implementations.
// No network, real account or Supabase service role is used.
const source = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
function between(a,b) {
  const i=source.indexOf(a);
  const j=source.indexOf(b,i+a.length);
  assert.ok(i>=0&&j>i, 'auth source anchors must exist; review extraction after refactor');
  return source.slice(i,j);
}
const core = between('const $=id=>document.getElementById(id);','async function signout()');
const signup = between("$('registerForm').onsubmit=","$('forgotForm').onsubmit=");
function setup({ signupResult, otpResult, profile = { numero: 23, apelido: 'Teste' }, admin = false }={}) {
  const entries = new Map();
  const element = id => {
    if (!entries.has(id)) entries.set(id, {
       value:'', textContent:'', hidden:false, disabled:false,
       classList:{toggle(){}}, setAttribute(){}, reportValidity(){return true;}
    });
    return entries.get(id);
  };
  const calls=[];
  const api={
    auth:{
      async signUp(payload){calls.push(['signup',payload]);return signupResult ?? {data:{session:null}}},
      async verifyOtp(payload){calls.push(['otp',payload]);return otpResult ?? {data:{session:{}}}},
      async resend(payload){calls.push(['resend',payload]);return {data:{}}},
      async getUser(){calls.push(['user']);return {data:{user:{id:'mock-id'}}}}
    },
    from(table){calls.push(['table',table]);return {select(){return this},eq(){return this},async maybeSingle(){return {data:profile}}}},
    async rpc(name){calls.push(['rpc',name]);return {data:admin}}
  };
  const doc={getElementById:element,querySelectorAll(selector){
    if(selector.startsWith('input[')) return ['registerPassword','registerRepeat','loginPassword'].map(element);
    if(selector==='button')return [element('registerButton')];
    return [];
  }};
  const ctx=vm.createContext({document:doc,STRUX_RELEASE:'test',api,openGame:async()=>{calls.push(['open'])},signout:async()=>{calls.push(['signout'])},refreshCoverMenu(){},diagnostic(){},setTimeout});
  vm.runInContext(core+'\nclient = api; let activePlayer;\n'+signup,ctx);
  Object.assign(element('registerEmail'),{value:' TEST@Example.com '});
  Object.assign(element('nickname'),{value:' Teste '});
  element('registerPassword').value=element('registerRepeat').value='Abc12345';
  return {ctx,element,calls, submit:()=>element('registerForm').onsubmit(), confirm:()=>element('confirmForm').onsubmit()};
}
test('registration validates and sends normalized email/nickname, waits for confirmation',async()=>{
  const s=setup(); await s.submit();
  assert.equal(s.calls.length,1);
  assert.equal(s.calls[0][0],'signup');
  assert.equal(s.calls[0][1].email,'test@example.com');
  assert.equal(s.calls[0][1].options.data.apelido,'Teste');
  assert.equal(s.element('confirmEmail').value,'test@example.com');
  assert.equal(s.element('confirm').hidden,false);
  assert.equal(s.element('registerPassword').value,'');
  assert.equal(s.element('registerButton').disabled,false);
});
test('mismatched passwords never call backend',async()=>{
  const s=setup();s.element('registerRepeat').value='abc'; await s.submit();
  assert.equal(s.calls.length,0); assert.match(s.element('message').textContent,/não coincidem/);
});
test('database signup failure remains on signup and reenables the form',async()=>{
  const s=setup({signupResult:{error:{status:500,code:'unexpected_failure',message:'Database error saving new user'}}});
  await s.submit();assert.match(s.element('message').textContent,/unexpected_failure/);
  assert.ok(!s.calls.some(x=>x[0]==='otp'));assert.equal(s.element('registerButton').disabled,false);
});
test('SMTP failure and rate limit have distinct messages',async()=>{
  const smtp=setup({signupResult:{error:{status:500,message:'Error sending confirmation email'}}});
  await smtp.submit(); assert.match(smtp.element('message').textContent,/enviar o e-mail/);
  const limit=setup({signupResult:{error:{status:429,code:'over_email_send_rate_limit'}}});
  await limit.submit(); assert.match(limit.element('message').textContent,/Limite/);
});
test('automatic confirmation cannot silently enter the game',async()=>{
  const s=setup({signupResult:{data:{session:{}}}});await s.submit();
  assert.equal(s.calls[1][0],'signout');assert.match(s.element('message').textContent,/Confirm email/);
});
test('successful OTP requires authenticated profile and opens only with verified role',async()=>{
  const s=setup();await s.submit();s.element('confirmCode').value='123456';await s.confirm();
  const types=s.calls.map(c=>c[0]);
  assert.ok(types.includes('otp'));assert.ok(types.includes('table'));assert.ok(types.includes('rpc'));assert.ok(types.includes('open'));
  assert.equal(s.element('playerCode').textContent,'STR-000023');
});
test('missing profile blocks game entry after confirmation (migration 001)',async()=>{
  const s=setup({profile:null});await s.submit();s.element('confirmCode').value='123456';await s.confirm();
  assert.ok(!s.calls.some(c=>c[0]==='open'));
  assert.match(s.element('message').textContent,/Perfil não encontrado/);
});
test('invalid/expired OTP stays outside game',async()=>{
  const s=setup({otpResult:{error:{status:403,code:'otp_expired',message:'expired token'}}});
  await s.submit();s.element('confirmCode').value='123456';await s.confirm();
  assert.match(s.element('message').textContent,/Código inválido ou expirado/);assert.ok(!s.calls.some(c=>c[0]==='open'));
});
