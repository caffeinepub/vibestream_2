import Array "mo:core/Array";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Blob "mo:core/Blob";
import List "mo:core/List";
import Migration "migration";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";

(with migration = Migration.run)
actor {
  include MixinStorage();

  type PostId = Nat;
  type CommentId = Nat;

  type Category = {
    #aiAnimation;
    #crafts;
    #essays;
    #crochetDesign;
    #cinema;
    #sports;
    #dance;
    #articles;
  };

  module Category {
    public func fromText(text : Text) : Category {
      switch (text.toLower().trim(#char ' ')) {
        case ("aianimation") { #aiAnimation };
        case ("crafts") { #crafts };
        case ("essays") { #essays };
        case ("crochetdesign") { #crochetDesign };
        case ("cinema") { #cinema };
        case ("sports") { #sports };
        case ("dance") { #dance };
        case ("articles") { #articles };
        case (_) { Runtime.trap("Invalid category text: '" # text # "'.") };
      };
    };

    public func toText(cat : Category) : Text {
      switch (cat) {
        case (#aiAnimation) { "aiAnimation" };
        case (#crafts) { "crafts" };
        case (#essays) { "essays" };
        case (#crochetDesign) { "crochetDesign" };
        case (#cinema) { "cinema" };
        case (#sports) { "sports" };
        case (#dance) { "dance" };
        case (#articles) { "articles" };
      };
    };
  };

  type ContentType = {
    #image;
    #video;
    #article;
  };

  module ContentType {
    public func fromText(text : Text) : ContentType {
      switch (text.toLower().trim(#char ' ')) {
        case ("image") { #image };
        case ("video") { #video };
        case ("article") { #article };
        case (_) { Runtime.trap("Invalid content type text: '" # text # "'.") };
      };
    };

    public func toText(ct : ContentType) : Text {
      switch (ct) {
        case (#image) { "image" };
        case (#video) { "video" };
        case (#article) { "article" };
      };
    };
  };

  type Post = {
    id : PostId;
    title : Text;
    description : Text;
    author_name : Text;
    created_at : Time.Time;
    likes : Nat;
    comments_count : Nat;
    category : Category;
    content_type : ContentType;
    image_url : ?Text;
    video_blob : ?Storage.ExternalBlob;
    article_body : ?Text;
    tags : [Text];
  };

  type Comment = {
    id : CommentId;
    post_id : PostId;
    author_name : Text;
    body : Text;
    created_at : Time.Time;
  };

  type PostInput = {
    title : Text;
    description : Text;
    author_name : Text;
    category : Text;
    content_type : Text;
    image_url : ?Text;
    video_blob : ?Storage.ExternalBlob;
    article_body : ?Text;
    tags : [Text];
  };

  var nextPostId = 9;
  var nextCommentId = 1;

  let posts = Map.fromIter<PostId, Post>(
    [
      (1, {
        id = 1;
        title = "Stunning AI Animation Showcase";
        description = "A collection of mind-blowing AI-generated animations.";
        author_name = "Alice";
        created_at = 1_712_647_408_469_970;
        likes = 25;
        comments_count = 0;
        category = #aiAnimation;
        content_type = #video;
        image_url = null;
        video_blob = null;
        article_body = null;
        tags = ["ai", "animation", "showcase"];
      }),
      (2, {
        id = 2;
        title = "Handmade Crafts Gallery";
        description = "Explore beautiful handmade crafts and art pieces.";
        author_name = "Bob";
        created_at = 1_712_736_308_440_292;
        likes = 18;
        comments_count = 0;
        category = #crafts;
        content_type = #image;
        image_url = ?"https://images.unsplash.com/photo-crafts-gallery";
        video_blob = null;
        article_body = null;
        tags = ["crafts", "handmade", "art"];
      }),
      (3, {
        id = 3;
        title = "Thought-Provoking Essays";
        description = "Read in-depth essays on various thought-provoking topics.";
        author_name = "Carol";
        created_at = 1_712_568_174_076_024;
        likes = 30;
        comments_count = 0;
        category = #essays;
        content_type = #article;
        image_url = null;
        video_blob = null;
        article_body = ?"This collection features well-crafted essays on philosophy, technology, and society.";
        tags = ["essays", "thoughts", "in-depth"];
      }),
      (4, {
        id = 4;
        title = "Crochet Design Inspiration";
        description = "Get inspired with stunning crochet design ideas.";
        author_name = "Dave";
        created_at = 1_712_483_113_796_525;
        likes = 15;
        comments_count = 0;
        category = #crochetDesign;
        content_type = #image;
        image_url = ?"https://images.unsplash.com/photo-crochet-inspiration";
        video_blob = null;
        article_body = null;
        tags = ["crochet", "design", "inspiration"];
      }),
      (5, {
        id = 5;
        title = "Cinematic Masterpieces";
        description = "Dive into the world of cinematic masterpieces.";
        author_name = "Eve";
        created_at = 1_712_405_327_221_205;
        likes = 22;
        comments_count = 0;
        category = #cinema;
        content_type = #video;
        image_url = null;
        video_blob = null;
        article_body = null;
        tags = ["cinema", "movies", "masterpieces"];
      }),
      (6, {
        id = 6;
        title = "Sports Highlights Reel";
        description = "Relive the best moments from various sports events.";
        author_name = "Frank";
        created_at = 1_712_316_954_537_902;
        likes = 12;
        comments_count = 0;
        category = #sports;
        content_type = #video;
        image_url = null;
        video_blob = null;
        article_body = null;
        tags = ["sports", "highlights", "events"];
      }),
      (7, {
        id = 7;
        title = "Expressive Dance Performances";
        description = "Experience the artistry of expressive dance performances.";
        author_name = "Grace";
        created_at = 1_712_229_847_244_011;
        likes = 28;
        comments_count = 0;
        category = #dance;
        content_type = #video;
        image_url = null;
        video_blob = null;
        article_body = null;
        tags = ["dance", "performances", "artistry"];
      }),
      (8, {
        id = 8;
        title = "Informative Articles";
        description = "Stay informed with well-researched articles on various topics.";
        author_name = "Henry";
        created_at = 1_712_154_419_639_983;
        likes = 10;
        comments_count = 0;
        category = #articles;
        content_type = #article;
        image_url = null;
        video_blob = null;
        article_body = ?"This collection features informative articles on current events, technology, and more.";
        tags = ["articles", "informative", "research"];
      }),
    ].values()
  );

  let comments = Map.empty<PostId, List.List<Comment>>();

  module Post {
    public func compareByLikes(p1 : Post, p2 : Post) : Order.Order {
      Nat.compare(p2.likes, p1.likes);
    };

    public func compareByCreatedAt(p1 : Post, p2 : Post) : Order.Order {
      Int.compare(p2.created_at, p1.created_at);
    };
  };

  public shared ({ caller }) func createPost(input : PostInput) : async PostId {
    let category = Category.fromText(input.category);
    let content_type = ContentType.fromText(input.content_type);

    let post : Post = {
      id = nextPostId;
      title = input.title;
      description = input.description;
      author_name = input.author_name;
      created_at = Time.now();
      likes = 0;
      comments_count = 0;
      category;
      content_type;
      image_url = input.image_url;
      video_blob = input.video_blob;
      article_body = input.article_body;
      tags = input.tags;
    };

    posts.add(nextPostId, post);

    let currentId = nextPostId;
    nextPostId += 1;
    currentId;
  };

  public query ({ caller }) func getAllPosts() : async [Post] {
    posts.values().toArray().sort(Post.compareByCreatedAt);
  };

  public query ({ caller }) func getPostById(id : PostId) : async Post {
    switch (posts.get(id)) {
      case (?(post)) { post };
      case (null) { Runtime.trap("Post with id " # id.toText() # " doesn't exist! ") };
    };
  };

  public query ({ caller }) func getPostsByCategory(category : Text) : async [Post] {
    let cat = Category.fromText(category);
    posts.values().toArray().filter(
      func(post) { post.category == cat }
    );
  };

  public query ({ caller }) func getPostsByContentType(content_type : Text) : async [Post] {
    let ct = ContentType.fromText(content_type);
    posts.values().toArray().filter(
      func(post) { post.content_type == ct }
    );
  };

  public shared ({ caller }) func likePost(id : PostId) : async Nat {
    switch (posts.get(id)) {
      case (?(post)) {
        let updatedPost : Post = {
          post with likes = post.likes + 1;
        };
        posts.add(id, updatedPost);
        updatedPost.likes;
      };
      case (null) { Runtime.trap("Post with id " # id.toText() # " doesn't exist! ") };
    };
  };

  public shared ({ caller }) func addComment(postId : PostId, author_name : Text, body : Text) : async CommentId {
    switch (posts.get(postId)) {
      case (?(post)) {
        let comment : Comment = {
          id = nextCommentId;
          post_id = postId;
          author_name;
          body;
          created_at = Time.now();
        };

        let updatedComments = switch (comments.get(postId)) {
          case (null) {
            let newCommentList = List.empty<Comment>();
            newCommentList.add(comment);
            newCommentList;
          };
          case (?existingComments) {
            existingComments.add(comment);
            existingComments;
          };
        };

        comments.add(postId, updatedComments);

        let updatedPost : Post = {
          post with comments_count = post.comments_count + 1;
        };
        posts.add(postId, updatedPost);

        let currentId = nextCommentId;
        nextCommentId += 1;
        currentId;
      };
      case (null) { Runtime.trap("Post with id " # postId.toText() # " doesn't exist! ") };
    };
  };

  public query ({ caller }) func getCommentsByPost(postId : PostId) : async [Comment] {
    switch (comments.get(postId)) {
      case (null) { [] };
      case (?commentList) { commentList.toArray() };
    };
  };

  public query ({ caller }) func searchPosts(keyword : Text) : async [Post] {
    posts.values().toArray().filter(
      func(post) {
        post.title.contains(#text keyword) or
        post.description.contains(#text keyword) or
        post.tags.findIndex(func(tag) { tag.contains(#text keyword) }) != null;
      }
    );
  };

  public query ({ caller }) func getTrendingPosts() : async [Post] {
    let sortedPosts = posts.values().toArray().sort(Post.compareByLikes);
    sortedPosts.sliceToArray(0, Nat8.toNat(8));
  };
};

