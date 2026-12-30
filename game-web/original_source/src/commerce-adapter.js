// Install in the embedding host before launching the game. Billing is optional.
// Supply server RPC bound to an authenticated account. No keys in the web view.
function installArcaneCommerce({web,googlePlay,server,rewards}){
 const provider=googlePlay||web
 if(!provider||!server)return
 const adapter={
  async catalog(ids){
   const offers=await provider.queryProducts(ids)
   return Object.fromEntries(offers.filter(o=>ids.includes(o.productId)&&o.formattedPrice).map(o=>[o.productId,o.formattedPrice]))
  },
  async purchase(productId){
   if(googlePlay){
    const account=await server.obfuscatedAccount()
    const p=await googlePlay.launchBillingFlow(productId,account)
    if(p.state!=='PURCHASED'||!p.purchaseToken)throw Error('Pending or cancelled')
    return {purchaseToken:p.purchaseToken}
   }
   const intent=await server.createCheckout(productId)
   await web.presentCheckout(intent)
   return {checkoutId:intent.id}
  },
  async restore(){
   if(googlePlay)await server.reconcileOwned(await googlePlay.queryPurchases())
   return {sync:true}
  },
  redeemSkin:async skin=>({skin}),
  verifyAndSync:request=>server.verifyAndSync(request)
 }
 if(rewards)adapter.rewarded=()=>rewards.present()
 window.ArcaneCommerce=Object.freeze(adapter)
}
