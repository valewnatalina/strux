client=clientMock;
document.querySelector('main').removeAttribute('inert'); // opening cinematic is outside this integration fixture
const checks={};
const checkFixture=(name,ok)=>{checks[name]=!!ok;};
const counts=kind=>mock.calls.filter(c=>c[0]===kind).length;
const clickGo=(section,target)=>$(section).querySelector('[data-go="'+target+'"]').click();
const submit=id=>$(id).querySelector('button.primary').click();
const idle=async()=>{
  for(let i=0;i<100;i++){if(!busy)return;await new Promise(r=>setTimeout(r,10));}
  throw Error('auth operation did not settle');
};
const fullForm=(repeat='FixturePa55')=>{
  $('nickname').value=' Fixture ';
  $('registerEmail').value='FIXTURE@EXAMPLE.INVALID';
  $('registerPassword').value='FixturePa55';
  $('registerRepeat').value=repeat;
};
const onlyVisible=name=>sections.every(id=>$(id).hidden===(id!==name));
const reset=()=>{mock.calls.length=0;mock.signup='normal';mock.otp='normal';mock.profile=true;mock.permission=false;activePlayer=null;go('login');};
const requestCode=async()=>{
  clickGo('login','register');fullForm();submit('registerForm');await idle();
};
function code(){ $('confirmCode').value='123456'; submit('confirmForm'); }
async function scenarios(){
  reset();
  clickGo('login','register');
  checkFixture('registerNavigation',onlyVisible('register'));
  fullForm('Different55');
  submit('registerForm');await idle();
  checkFixture('passwordMismatch',counts('signup')===0&&onlyVisible('register')&&$('message').textContent.includes('não coincidem'));
  fullForm();
  const passToggle=$('registerForm').querySelector('[data-toggle="registerPassword"]');
  passToggle.click();checkFixture('passwordToggle', $('registerPassword').type==='text'&&passToggle.getAttribute('aria-label')==='Ocultar senha');
  passToggle.click();
  submit('registerForm');
  checkFixture('pendingDisablesControls',busy&&$('registerForm').querySelector('button.primary').disabled);
  submit('registerForm'); // disabled real control cannot dispatch a second submit
  await idle();
  checkFixture('normalizedSingleSubmission',counts('signup')===1&&mock.calls[0][1]===fixtureEmail&&mock.calls[0][2]==='Fixture');
  checkFixture('confirmationShown',onlyVisible('confirm')&&$('confirmEmail').value===fixtureEmail&&counts('open')===0);
  checkFixture('passwordsCleared',$('registerPassword').value===''&&$('registerRepeat').value===''&&$('registerPassword').type==='password');
  $('resend').click();await idle();
  checkFixture('resendConfirmed',counts('resend')===1&&mock.calls.at(-1)[1]===fixtureEmail);
  mock.otp='expired';code();await idle();
  checkFixture('expiredCodeDenied',onlyVisible('confirm')&&counts('open')===0&&$('message').textContent.includes('expirado'));
  checkFixture('failedOtpControlRestored',!$('confirmForm').querySelector('button.primary').disabled);
  mock.otp='normal';mock.profile=false;code();await idle();
  checkFixture('missingProfileDenied',onlyVisible('account')&&activePlayer===null&&counts('open')===0&&$('message').textContent.includes('Perfil não encontrado'));
  checkFixture('missingProfileRetry',!$('enterGame').hidden&&$('playerCode').textContent==='Não confirmado');
  reset();await requestCode();mock.permission=null;code();await idle();
  checkFixture('missingPermissionDenied',activePlayer===null&&counts('open')===0&&$('message').textContent.includes('Permissão não confirmada'));
  reset();await requestCode();code();await idle();
  checkFixture('verifiedProfileEntry',onlyVisible('account')&&counts('open')===1&&$('playerCode').textContent==='STR-000023'&&$('role').textContent==='Jogador'&&$('profileInfo').textContent==='Fixture');
  checkFixture('otpClearedAfterEntry',$('confirmCode').value==='');
  reset();mock.signup='database';await requestCode();
  checkFixture('dbErrorNoEntry',onlyVisible('register')&&counts('open')===0&&$('message').textContent.includes('unexpected_failure')&&!$('registerForm').querySelector('button.primary').disabled);
  reset();mock.signup='rate';await requestCode();
  checkFixture('rateLimitNoEntry',onlyVisible('register')&&$('message').textContent.includes('Limite')&&counts('open')===0);
  reset();mock.signup='auto';await requestCode();
  checkFixture('automaticSessionDenied',onlyVisible('login')&&counts('signout')===1&&counts('open')===0&&$('message').textContent.includes('Confirm email'));
  reset();
  $('loginEmail').value='FIXTURE@EXAMPLE.INVALID';$('loginPassword').value='FixturePa55';submit('loginForm');await idle();
  checkFixture('unconfirmedLoginRedirect',onlyVisible('confirm')&&$('confirmEmail').value===fixtureEmail&&counts('login')===1&&counts('open')===0);
  checkFixture('noPolicyViolation',visits.length===0);
  return checks;
}
scenarios().then(result=>{
  $('fixture-result').textContent=JSON.stringify({status:Object.values(result).every(Boolean)?'ok':'failed',checks:result,execution:'browser'});
}).catch(e=>{
  $('fixture-result').textContent=JSON.stringify({status:'failed',checks,reason:String(e.message).slice(0,100)});
});
