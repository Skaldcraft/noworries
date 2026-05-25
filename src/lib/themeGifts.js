const hasAnyTag = (giftTags = [], requiredTags = []) => {
  if (!requiredTags.length) return true;
  return requiredTags.some((tag) => giftTags.includes(tag));
};

const getTagScore = (giftTags = [], wantedTags = []) => (
  wantedTags.reduce((score, tag) => score + (giftTags.includes(tag) ? 1 : 0), 0)
);

export function getGiftsByEvent(gifts, eventTag) {
  const seen = new Set();

  return gifts.filter((gift) => {
    if (!gift.eventTags?.includes(eventTag) || seen.has(gift.id)) return false;
    seen.add(gift.id);
    return true;
  });
}

export function getThemeGiftGroups(gifts, themeConfig, eventTag) {
  const eventGifts = getGiftsByEvent(gifts, eventTag);

  return themeConfig.groups
    .map((group) => {
      const products = eventGifts
        .filter((gift) => (
          hasAnyTag(gift.useCaseTags, group.useCaseTags)
          || hasAnyTag(gift.profileTags, group.profileTags)
        ))
        .map((gift) => ({
          gift,
          score: getTagScore(gift.useCaseTags, group.useCaseTags) * 2
            + getTagScore(gift.profileTags, group.profileTags),
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, group.limit || 4)
        .map(({ gift }) => gift);

      return {
        ...group,
        products,
      };
    })
    .filter((group) => group.products.length > 0);
}
