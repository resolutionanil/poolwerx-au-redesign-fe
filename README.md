## Netlify Forms

1. Enable netlify forms on netlify project.

## Animations

1. ref : https://www.figma.com/proto/vnlmOYAc3zANiVtaTTrorY/Symal-Designs?page-id=3330%3A12168&type=design&node-id=3330-12457&viewport=835%2C495%2C0.19&t=INZl9jBWebJl9nwf-1&scaling=min-zoom

2. GridCardLinks
3. Quotes and text timings

## Render JSON on html for dev

- ` <pre>{JSON.stringify(data, null, 2)}</pre>`

## Testing netlify functions on local build

1. run `npm run ntl:dev`
   - make sure to check ports in [dev] of netlify.toml file
   - netlify dev runs @ 8888
   - astro dev runs @ 8080 (without https)

## Logics

[ ] - isStoryblokInEditMode added

## TODO

- [x] Test Forms.
- [x] Modal Implementation
  - [x] Figure out a way to add modal triggers in Rich Text content or a link on the page
  - [ ] Update Video modal to use teleport
- [ ] Forms
      [x] - change actions / method ?
      [ ] - algolia index ( for stage & for Prod)
- [ ] Storyblok
  - [x] create a task to push to prod
  - [ ] updated third-party script implementation

### PROD CHECKLIST

- [ ] remove robot.txt
