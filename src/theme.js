// Teksten en kleuren per thema. Op /sinterklaas wordt het Sinterklaas-thema gebruikt.
import { IS_SINT, PARTY_LABEL } from './schedule.js';

export { IS_SINT };

const BORREL_TEXT = {
  title: `Aftellen tot BorrelTĳd — donderdag ${PARTY_LABEL} uur`,
  brand: 'Aftellen tot BorrelTĲD',
  takeover: 'BORRELTĲD',
  pre: 'De snackregen begint om 14:00 uur.',
  snacks: 'Nog even volhouden… de schaal raakt voller!',
  airfryer: 'Airfryer voorverwarmen — de bitterballen draaien!',
  airfryerBanner: 'AIRFRYER VOORVERWARMEN!',
  party: `${PARTY_LABEL} uur! De borrel kan beginnen!`,
  partyBanner: 'De borrel is begonnen — proost!',
  partyUntil: 'Het feest is begonnen — tot 18:00 uur!',
  after: `Deze ronde is voorbij — we tellen af naar donderdag ${PARTY_LABEL}!`,
  bowl: 'Snacks in de schaal',
  labelSnacks: 'Snacks vallen binnen',
  labelAirfryer: 'Airfryer gaat open',
};

const SINT_TEXT = {
  title: `Aftellen tot Sinterklaas — donderdag ${PARTY_LABEL} uur`,
  brand: 'Aftellen tot Sinterklaas',
  takeover: 'SINTERKLAAS',
  pre: 'De pepernotenregen begint om 14:00 uur.',
  snacks: 'Nog even volhouden… de schoen raakt al voller!',
  airfryer: 'De stoomboot legt aan — de Sint is bijna hier!',
  airfryerBanner: 'DE STOOMBOOT LEGT AAN!',
  party: `${PARTY_LABEL} uur! Sinterklaas is in het land!`,
  partyBanner: 'Sinterklaas is er — hoera!',
  partyUntil: 'Het Sinterklaasfeest is begonnen — tot 18:00 uur!',
  after: 'Het feest is voorbij — dank je wel, Sinterklaasje!',
  bowl: 'Strooigoed in de schaal',
  labelSnacks: 'Pepernoten vallen',
  labelAirfryer: 'Stoomboot legt aan',
};

export const TEXT = IS_SINT ? SINT_TEXT : BORREL_TEXT;

/** Achtergrond en mist van de 3D-scène. */
export const SCENE_BG = IS_SINT ? '#4a0c12' : '#0b0e14';
