# VibeStream

## Current State
The project is WildCare, a Pinterest-like board for wildlife and animal care. It has a Motoko backend with posts, categories (wildlife, DIY, pet care, conservation), likes, and search. The frontend is a masonry grid with add/detail modals.

## Requested Changes (Diff)

### Add
- New content categories: AI Animation, Crafts & DIY, Essays (Quora-style digest), Crochet Design, Cinema, Sports, Dance
- Article posts with rich text body (long-form content)
- Video uploads by users (via blob-storage)
- Content type field on posts: `#video | #article | #image`
- Dedicated feed tabs: Trending, Latest, Videos, Articles
- Engagement features: comments count (stored), likes
- Author display name on all content

### Modify
- Replace old wildlife/animal categories with entertainment categories
- Extend post schema to support video_url, article_body, content_type
- Update createPost to accept content_type and article_body
- Remove old sample data, add new sample data for entertainment categories

### Remove
- Wildlife Protection, Animal Caretaking, Pet Care, Conservation categories
- WildCare branding

## Implementation Plan
1. Backend: new Category variants (aiAnimation, crafts, essays, crochetDesign, cinema, sports, dance, articles), new Post fields (content_type, article_body, video_url, comments_count), update createPost signature
2. Frontend: new branding "VibeStream", redesigned header with feed tabs, masonry grid showing all post types, video player for video posts, article reader modal, upload form supporting video files, rich article editor
3. Blob storage integration for user video uploads
