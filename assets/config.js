// minmoske.com – innstillinger
// Fyll inn lenkene til butikkene når appen er publisert. Tom lenke = knappen viser «kommer snart».
window.MINMOSKE = {
  appStoreUrl: '',   // f.eks. 'https://apps.apple.com/no/app/min-moske/id1234567890'
  playUrl: '',       // 'https://play.google.com/store/apps/details?id=no.minmoske.app'

  // Supabase: brukes bare av skjemaet «Be om tilbud».
  // Samme to verdier som EXPO_PUBLIC_SUPABASE_URL og EXPO_PUBLIC_SUPABASE_ANON_KEY i appen.
  // Bare den offentlige nøkkelen (publishable/anon) – aldri secret- eller service_role-nøkkelen.
  supabaseUrl: '',   // 'https://vmbgidzymzxoyzcvcudw.supabase.co'
  supabaseKey: '',   // 'sb_publishable_IS9sek3FNBO3TzFcnxSAaw_U9K2DlkQ'
};
