import ArticleHeadingContentCTABlock from '~/components/Article/ArticleHeadingContentCTA.astro';
import ComponentNotFound from '~/components/Base/ComponentNotFound.astro';
import ArticleKeyTakeawaysBlock from '~/components/Article/ArticleKeyTakeaways.astro';
import ArticleQuoteBlock from '~/components/Article/ArticleQuote.astro';
import ArticleMoreInfoBlock from '~/components/Article/ArticleMoreInfo.astro';
import ArticleCTABlock from '~/components/Article/ArticleCTA.astro';
import ArticleAccordionBlock from '~/components/Article/ArticleAccordion.astro';
import ArticleNoticeBlock from '~/components/Article/ArticleNotice.astro';
import type {
  ArticleAccordion,
  ArticleCTA,
  ArticleHeadingContentCTA,
  ArticleKeyTakeaways,
  ArticleMoreInfo,
  ArticleNotice,
  ArticleQuote,
  ArticleOverview,
} from '~/models';
import ArticleMediaCarousel from '~/components/Article/ArticleMediaCarousel.astro';
import ArticleMedia from '~/components/Article/ArticleMedia.astro';
import ArticleOverviewBlock from '~/components/Article/ArticleOverview.astro';
import ArticleTitleLarge from '~/components/Article/ArticleTitleLarge.astro';

export const componentMap = {
  article_overview: ArticleOverviewBlock,
  article_heading_content_cta: ArticleHeadingContentCTABlock,
  article_key_takeaways: ArticleKeyTakeawaysBlock,
  article_quote: ArticleQuoteBlock,
  article_more_info: ArticleMoreInfoBlock,
  article_cta: ArticleCTABlock,
  article_accordion: ArticleAccordionBlock,
  article_notice: ArticleNoticeBlock,
  article_media_carousel: ArticleMediaCarousel,
  article_media: ArticleMedia,
  article_title_large: ArticleTitleLarge,
};

type ComponentMap = {
  type: keyof typeof componentMap;
  props:
    | ArticleOverview
    | ArticleHeadingContentCTA
    | ArticleKeyTakeaways
    | ArticleQuote
    | ArticleMoreInfo
    | ArticleCTA
    | ArticleAccordion
    | ArticleNotice
    | null;
  component: (typeof componentMap)[keyof typeof componentMap];
};

export function formatArticleContentComponents(kontentComponents: any): ComponentMap[] {
  const components = kontentComponents.map((component: any): ComponentMap | null => {
    const type = component.system.type as keyof typeof componentMap;

    // Type guard to check if the type exists in componentMap
    // check if the type exists in componentMap and return
    // the corresponding component and props
    if (type in componentMap) {
      return {
        type,
        props: {
          ...component.elements,
          ...component.system,
        },
        component: componentMap[type],
      };
    }

    return {
      type,
      props: null,
      component: ComponentNotFound,
    };
  });

  // Filter out null values and assert the type
  return components.filter((comp: ComponentMap) => comp !== null);
}
