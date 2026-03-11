import Map "mo:core/Map";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Storage "blob-storage/Storage";

module {
  type OldPost = {
    id : Nat;
    title : Text;
    description : Text;
    image_url : Text;
    category : {
      #wildlifeProtection;
      #animalCaretaking;
      #diyIdeas;
      #petCare;
      #conservation;
    };
    tags : [Text];
    likes : Nat;
    author_name : Text;
    created_at : Time.Time;
  };

  type OldActor = {
    posts : Map.Map<Nat, OldPost>;
    nextPostId : Nat;
  };

  type NewPost = {
    id : Nat;
    title : Text;
    description : Text;
    author_name : Text;
    created_at : Time.Time;
    likes : Nat;
    comments_count : Nat;
    category : {
      #aiAnimation;
      #crafts;
      #essays;
      #crochetDesign;
      #cinema;
      #sports;
      #dance;
      #articles;
    };
    content_type : {
      #image;
      #video;
      #article;
    };
    image_url : ?Text;
    video_blob : ?Storage.ExternalBlob;
    article_body : ?Text;
    tags : [Text];
  };

  type NewComment = {
    id : Nat;
    post_id : Nat;
    author_name : Text;
    body : Text;
    created_at : Time.Time;
  };

  type NewActor = {
    posts : Map.Map<Nat, NewPost>;
    comments : Map.Map<Nat, List.List<NewComment>>;
    nextPostId : Nat;
    nextCommentId : Nat;
  };

  public func run(old : OldActor) : NewActor {
    let newPosts = old.posts.map<Nat, OldPost, NewPost>(
      func(_id, oldPost) {
        {
          id = oldPost.id;
          title = oldPost.title;
          description = oldPost.description;
          author_name = oldPost.author_name;
          created_at = oldPost.created_at;
          likes = oldPost.likes;
          comments_count = 0;
          category = #articles;
          content_type = #image;
          image_url = ?oldPost.image_url;
          video_blob = null;
          article_body = null;
          tags = oldPost.tags;
        };
      }
    );

    {
      posts = newPosts;
      comments = Map.empty<Nat, List.List<NewComment>>();
      nextPostId = old.nextPostId;
      nextCommentId = 1;
    };
  };
};
