import { mundialFutbol2026Guide } from './mundial-futbol-2026';
import { regalosContraElCalorGuide } from './regalos-contra-el-calor';

const eclipseAgosto2026GuideCard = {
	url: '/eclipse-agosto-2026',
	tag: 'EVENTO · 12 AGO 2026',
	emoji: '🌑',
	title: 'Eclipse solar sobre España',
	desc: 'La primera totalidad visible desde la Península desde 1912. ¿Con quién quieres vivirlo?',
	highlight: true,
	direct: true,
	cardBg: '#15182f',
	cardText: '#FAF8F4',
	cardTagBg: 'transparent',
	cardTagBorder: 'rgba(184, 168, 138, 0.3)',
	cardTagText: '#B8A88A',
};

const mundialCard = mundialFutbol2026Guide.guideCard;
mundialCard.cardBg = '#045694';
mundialCard.cardText = '#FFFFFF';
mundialCard.cardTagBg = 'transparent';
mundialCard.cardTagBorder = 'rgba(255, 255, 255, 0.3)';
mundialCard.cardTagText = '#FFFFFF';
mundialCard.highlight = false;

const calorCard = regalosContraElCalorGuide.guideCard;
calorCard.cardBg = '#F57C00';
calorCard.cardText = '#FFFFFF';
calorCard.cardTagBg = 'transparent';
calorCard.cardTagBorder = 'rgba(255, 255, 255, 0.3)';
calorCard.cardTagText = '#FFFFFF';
calorCard.highlight = false;

export const guideCards = [
	mundialCard,
	eclipseAgosto2026GuideCard,
	calorCard,
];

export { mundialFutbol2026Guide, regalosContraElCalorGuide };
