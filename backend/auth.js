const crypto = require('crypto');
const {promisify} = require('util');
const scrypt = promisify(crypto.scrypt);
async function hashPassword(password) { if(typeof password !== 'string' || password.length < 12 || password.length > 256) throw new Error('Password must be 12 to 256 characters'); const salt=crypto.randomBytes(16).toString('hex'); const hash=await scrypt(password,salt,64); return `scrypt:${salt}:${hash.toString('hex')}`; }
async function verifyPassword(password,encoded) { if(typeof password!=='string'||password.length>256||!encoded) return false; const [scheme,salt,hex]=encoded.split(':'); if(scheme!=='scrypt'||!salt||!hex)return false; const expected=Buffer.from(hex,'hex'); if(expected.length!==64)return false; const actual=await scrypt(password,salt,64);return crypto.timingSafeEqual(expected,actual); }
module.exports={hashPassword,verifyPassword};
