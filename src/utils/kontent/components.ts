import { deliveryClient } from '.';
import ComponentNotFound from '~/components/Base/ComponentNotFound.astro';
import type {
  HeroTier1 as HeroTierProps,
  HeroTier2 as HeroTier4Props,
  ContentStripWithScroller as ContentStripWithScrollerProps,
  TextBlockSection as TextBlockProps,
  ContentBlockWithStaggeredCards as ContentBlockWithStaggeredCardsProps,
  // LocationBlock as LocationBlockProps,
  TwoColumnTextBlock as TwoColumnTextBlockProps,
  CowsSection as CowsSectionProps,
  LogoClouds as LogoCloudsProps,
  TestimonialsFullWidth as TestimonialsFullWidthProps,
  FeatureArticleBlock as FeatureArticleBlockProps,
  KeyProofPoint as KeyProofPointBlockProps,

  //product details page
  ProductInformationAccordion as ProductInformationAccordionProps,
  FAQ as FAQProps,
  HeroProduct as HeroProductProps,
  CallToActionBlock as CallToActionProps,
  QuoteBlock as QuoteBlockProps,
  Video as NearestLocationBlockLargeProps,
  TextBlock as TextBlockComponentProps,
  TextAndTable as TextAndTableComponentProps,
  HeroArticle as HeroArticleProps,
  FeatureRecipeLinksBlock as FeatureRecipeLinksBlockProps,
  RecipeOverview as RecipeOverviewProps,
  SearchResults as SearchResultsProps,
  RecipeListing as RecipeListingProps,
  ThirdPartyScript as PageSpecificScriptsProps,
  PDFRenderer as PDFRendererProps,
} from '~/models/index';

import ContentBlockWithStaggeredCards from '~/sections/Contents/ContentBlockWithStaggeredCards.astro';
import LocationBlock from '~/components/LocationBlock/LocationBlock.astro';
import LogoClouds from '~/components/LogoClouds/LogoClouds.astro';
import TestimonialFullWidthCarouselBlock from '~/components/Carousels/TestimonialFullWidthCarouselBlock.astro';
import FeatureArticleBlock from '~/sections/CardBlocks/FeatureArticleBlock.astro';
import CowsSection from '~/sections/Cow/CowsSection.astro';
import ProductInformation from '~/components/Information/ProductInformation.astro';
import FAQ from '~/sections/FAQ/FAQ.astro';
import ContentBlockWithMediaText from '~/sections/Contents/ContentBlockWithMediaText.astro';
import KeyProofPointBlock from '~/components/ProofPoints/KeyProofPointBlock.astro';
import HeroTier1 from '~/sections/Hero/HeroTier1.astro';
import HeroTier2 from '~/sections/Hero/HeroTier2.astro';
import HeroTier3 from '~/sections/Hero/HeroTier3.astro';
import HeroProduct from '~/sections/Hero/HeroProduct.astro';
import ProductListing from '~/sections/Product/ProductListing.astro';
import TextBlock from '~/components/Content/TextBlock.astro';
import ContentStripWithScroller from '~/components/ContentStripWithScroller/ContentStripWithScroller.astro';
import TextBlockTwoColumnSection from '~/sections/Contents/TextBlockTwoColumnSection.astro';
import HeroTier4 from '~/sections/Hero/HeroTier4.astro';
import NoticeBlock from '~/components/Notice/NoticeBlock.astro';
import ContentBlockWithLinkCards from '~/components/Carousels/ContentBlockWithLinkCards.astro';
import CallToActionBlock from '~/components/Content/CallToActionBlock.astro';
import QuoteBlock from '~/components/Content/QuoteBlock.astro';
import NearestLocationBlockLarge from '~/components/LocationBlock/NearestLocationBlockLarge.astro';
import TextBlockComponent from '~/components/Content/TextBlockComponent.astro';
import TextAndTableComponent from '~/components/Content/TextAndTableComponent.astro';
import HeroArticle from '~/sections/Hero/HeroArticle.astro';
import ArticleContentMain from '~/components/Article/ArticleContentMain.astro';
import FeatureRecipeLinksBlock from '~/sections/CardBlocks/FeatureRecipeLinksBlock.astro';
import ProductReviewComprehensive from '~/components/Reviews/ProductReviewComprehensive.astro';
import RecipeOverview from '~/components/Recipe/RecipeOverview.astro';
import RecipeDetails from '~/components/Recipe/RecipeDetails.astro';
import SearchResultsPage from '~/components/Search/SearchResultsPage.astro';
import RecipeListing from '~/components/Recipe/RecipeListing.astro';
import StaticContentBlockWithLinkCards from '~/sections/Contents/StaticContentBlockWithLinkCards.astro';
import ContactUsForm from '~/components/ContactUsForm/ContactUsForm.astro';
import PageSpecificScripts from '~/components/ThirdPartyScript/PageSpecificScripts.astro';
import WhereToBuy from '~/components/WhereToBuy.astro';
import PDFRenderer from '~/components/PDFRenderer/PDFRenderer.astro';

export const componentMap = {
  hero_tier_1: HeroTier1,
  hero_tier_2: HeroTier2,
  hero_tier_3: HeroTier3,
  hero_tier_4: HeroTier4,
  content_strip_with_scroller: ContentStripWithScroller,
  products_listing: ProductListing,
  text_block_section: TextBlock,
  content_block_with_staggered_cards: ContentBlockWithStaggeredCards,
  location_block: LocationBlock,
  two_column_text_block: TextBlockTwoColumnSection,
  cows_section: CowsSection,
  logo_clouds: LogoClouds,
  testimonials_full_width: TestimonialFullWidthCarouselBlock,
  feature_article_block: FeatureArticleBlock,
  key_proof_point: KeyProofPointBlock,
  notice: NoticeBlock,
  content_block_with_link_cards: ContentBlockWithLinkCards,
  static_content_block_with_link_cards: StaticContentBlockWithLinkCards,

  //product details page
  product_information_accordion: ProductInformation,
  faq: FAQ,
  content_block_with_media_text: ContentBlockWithMediaText,
  hero_product: HeroProduct,
  call_to_action_block: CallToActionBlock,
  quote_block: QuoteBlock,
  video: NearestLocationBlockLarge,
  text_block: TextBlockComponent,
  text_and_table: TextAndTableComponent,
  hero_article: HeroArticle,
  article_content: ArticleContentMain,
  feature_recipe_links_block: FeatureRecipeLinksBlock,
  product_review_comprehensive: ProductReviewComprehensive,
  recipe_overview: RecipeOverview,
  recipe_details: RecipeDetails,
  recipe_listing: RecipeListing,
  search_results: SearchResultsPage,
  contact_us_form: ContactUsForm,
  where_to_buy: WhereToBuy,

  //third party script
  third_party_script: PageSpecificScripts,
  pdf_renderer: PDFRenderer,
};

export const getSpotlightPage = async (slug: string) => {
  const response = await deliveryClient
    .items()
    .type('page_spotlight')
    .equalsFilter('elements.url', slug)
    .limitParameter(1)
    .depthParameter(3)
    .orderByDescending('system.lastModified')
    .toPromise();

  return response.data.items[0] || null;
};

type ComponentMap = {
  type: keyof typeof componentMap;
  props:
    | HeroTierProps
    | HeroTier4Props
    | HeroProductProps
    | ContentStripWithScrollerProps
    | TextBlockProps
    | ContentBlockWithStaggeredCardsProps
    // | LocationBlockProps
    | TwoColumnTextBlockProps
    | CowsSectionProps
    | LogoCloudsProps
    | TestimonialsFullWidthProps
    | FeatureArticleBlockProps
    | KeyProofPointBlockProps
    | ProductInformationAccordionProps
    | FAQProps
    | CallToActionProps
    | QuoteBlockProps
    | NearestLocationBlockLargeProps
    | TextBlockComponentProps
    | TextAndTableComponentProps
    | HeroArticleProps
    | FeatureRecipeLinksBlockProps
    | RecipeOverviewProps
    | RecipeListingProps
    | SearchResultsProps
    | PageSpecificScriptsProps
    | PDFRendererProps
    | null;
  component: (typeof componentMap)[keyof typeof componentMap];
};

export function formatPageComponents(kontentPage: any): ComponentMap[] {
  const kontentComponents = kontentPage?.elements?.content?.linkedItems || [];

  let articleDetails = null;
  let productReviews = null;

  if (kontentPage?.system?.type === 'article') {
    articleDetails = {
      categories: kontentPage?.elements?.categories?.value || [],
      written_by: kontentPage?.elements?.written_by?.linkedItems?.[0] || null,
      peer_reviewed_by: kontentPage?.elements?.peer_reviewed_by?.linkedItems?.[0] || null,
      first_published_date: kontentPage?.elements?.first_published_date || null,
      last_updated_date: kontentPage?.elements?.last_updated_date || null,
      next_review_date: kontentPage?.elements?.next_review_date || null,
      bottom_copyright_text: kontentPage?.elements?.content?.linkedItems?.[1]?.elements?.bottom_copyright_text || null,
      share_text: kontentPage?.elements?.content?.linkedItems?.[1]?.elements?.share_text || null,
    };
  }
  if (kontentPage?.system?.type === 'product' && kontentPage?.elements?.product_review_au_id) {
    productReviews = {
      product_review_au_id: kontentPage?.elements?.product_review_au_id?.value,
    };
  }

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
          ...(articleDetails ? articleDetails : {}),
          ...(productReviews ? productReviews : {}),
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
