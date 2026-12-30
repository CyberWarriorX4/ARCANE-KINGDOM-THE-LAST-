'use strict'
// Server entry point. Keep this file off the client. The authenticated session,
// provider SDK and transactional database are supplied by the deployment.
// All IDs from a client are hints. The provider resolves canonical IDs and
// entitlement owner. Use an account-bound checkout or obfuscated account ID.
// DB requirements: serializable transactions, row locking, unique event keys
// across all accounts, unique entitlement per owner, durable delivery outbox.
const products = Object.freeze({
 starter_pack:[100,8,0,false,false], crystal_small:[60,0,0,false,true],
 crystal_medium:[180,0,0,false,true], crystal_large:[500,0,0,false,true],
 cosmetic_bundle:[0,4,112,false,false], vip_forever:[0,12,1008,true,false]
})
function service({db,providers,appIds}){
 return async function verifyAndSync(session,request){
  const uid=session?.accountId,channel=session?.channel
  if(!uid||!['web','googlePlay'].includes(channel))throw Error('Unauthorized')
  const gateway=providers[channel],op=request.operation
  if(!['purchase','restore','rewarded','redeem'].includes(op))throw Error('Unknown operation')
  // Web gateway fetches completed checkout and line items using server credentials.
  // Google gateway queries the purchase token via Android Publisher server API.
  // Restore enumerates owned products and reconciles the existing account ledger.
  // Reward gateway requires a verified server-to-server completion, never UI callbacks.
  let items=[]
  if(op==='purchase')items=[await gateway.verifyPurchase(request.receipt,uid)]
  if(op==='restore')items=await gateway.verifiedEntitlements(uid)
  if(op==='rewarded')items=[await gateway.verifyReward(request.receipt,uid)]
  return db.serializable(async tx=>{
   const wallet=await tx.lockWallet(uid)
   for(const event of items){
    const ad=op==='rewarded',sku=event.sku
    if(!appIds[channel]||event.appId!==appIds[channel]||event.owner!==uid||!event.eventId||
       event.state!==(ad?'completed':'paid')||event.revoked||event.quantity!==1||
       (ad?sku!=='rewarded_crystals':!Object.hasOwn(products,sku))||
       (op==='purchase'&&sku!==request.productId))throw Error('Unverified')
    const [amount,castles,paints,vip,repeat]=ad?[3,0,0,false,true]:products[sku]
    // insertOnce returns false for a duplicate event and rejects conflicting owners.
    if(!await tx.insertOnce(channel,event.eventId,uid,sku))continue
    if(!repeat&&!await tx.claimEntitlement(uid,sku))continue
    wallet.balance+=amount
    wallet.castles|=castles
    wallet.paints|=paints
    wallet.vip=wallet.vip||vip
    wallet.revision++
    if(channel==='googlePlay'&&!ad)await tx.queueDelivery(event.eventId,repeat?'consume':'acknowledge')
   }
   if(op==='redeem'){
    const i=request.receipt?.skin
    if(![2,3,4,5,6].includes(i))throw Error('Invalid cosmetic')
    const key=i<4?'castles':'paints'
    if(!(wallet[key]&(1<<i))){
     if(wallet.balance<18)throw Error('Balance')
     wallet.balance-=18
     wallet[key]|=1<<i
     wallet.revision++
    }
   }
   await tx.saveWallet(uid,wallet)
   return {status:'verified',balance:wallet.balance,castles:wallet.castles,paints:wallet.paints,vip:!!wallet.vip,revision:wallet.revision}
  })
 }
}
module.exports={service,products}
