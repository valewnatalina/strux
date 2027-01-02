'use strict';
// Synthetic identity; never uses a real account or an external service.
const fixtureEmail = 'fixture@example.invalid';
const fakeId = '00000000-0000-4000-8000-000000000001';
const mock = {calls: [], signup: 'normal', otp: 'normal', profile: true, permission: false};
const clientMock = {
  auth: {
    async signUp(payload) {
      mock.calls.push(['signup',payload.email,payload.options.data.apelido]);
      await new Promise(r=>setTimeout(r,30));
      if(mock.signup==='database') return {error:{status:500,code:'unexpected_failure',message:'Database error saving new user'}};
      if(mock.signup==='rate') return {error:{status:429,code:'over_email_send_rate_limit'}};
      return {data:{session:mock.signup==='auto'?{}:null}};
    },
    async verifyOtp(payload) {
      mock.calls.push(['otp',payload.email,payload.type]);
      return mock.otp==='expired'?{error:{status:403,code:'otp_expired'}}:{data:{session:{}}};
    },
    async resend(payload) {mock.calls.push(['resend',payload.email,payload.type]);return {data:{}}},
    async getUser() {mock.calls.push(['user']);return {data:{user:{id:fakeId}}}},
    async signInWithPassword(payload) {mock.calls.push(['login',payload.email]);return {error:{code:'email_not_confirmed'}}}
  },
  from(table) {
    mock.calls.push(['table',table]);
    return {select(){return this},eq(){return this},async maybeSingle(){return {data:mock.profile?{numero:23,apelido:'Fixture'}:null}}};
  },
  async rpc(name) {mock.calls.push(['rpc',name]);return {data:mock.permission}}
};
const STRUX_RELEASE='fixture';
let activePlayer=null;
function refreshCoverMenu(){}
function diagnostic(){}
async function openGame(){mock.calls.push(['open']);}
async function signout(){mock.calls.push(['signout']);activePlayer=null;verifiedRecovery=false;go('login');}
const visits = [];
window.addEventListener('securitypolicyviolation',e=>visits.push(e.violatedDirective));
