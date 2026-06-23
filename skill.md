# Instagram Clone Skill

## Project Overview

Build a production-quality Instagram-inspired mobile application using React Native and Expo. The application should be architected for scalability, maintainability, and modern development practices.

## Tech Stack

### Frontend

* React Native
* Expo SDK
* Expo Router
* TypeScript
* Zustand
* TanStack Query

### Authentication

* Clerk Expo

### Backend Services

* Supabase PostgreSQL
* Supabase Storage
* Supabase Realtime
* Supabase Edge Functions

### Notifications

* Firebase Cloud Messaging (FCM)
* Expo Notifications

### Forms & Validation

* React Hook Form
* Zod

### UI

* NativeWind (Tailwind for React Native)
* React Native Reanimated
* React Native Gesture Handler

## Architecture Principles

* Feature-based folder structure
* Type-safe code
* Reusable UI components
* Custom hooks for business logic
* Repository pattern for data access
* Strict TypeScript
* Responsive layouts
* Offline-friendly experience
* Production-ready error handling

## Features

### Authentication

* Sign Up
* Sign In
* Google Authentication
* Forgot Password
* Logout
* Session Persistence
* Protected Routes

### User Profiles

* Profile Picture
* Username
* Bio
* Edit Profile
* Followers Count
* Following Count
* Posts Count

### Feed

* Infinite Scrolling
* Pull To Refresh
* Feed Pagination
* Optimized FlatList Rendering
* Feed Caching

### Posts

* Create Post
* Upload Single Image
* Upload Multiple Images
* Caption Support
* Delete Own Post
* View Post Details

### Likes

* Like Post
* Unlike Post
* Like Count
* Real-Time Like Updates

### Comments

* Add Comment
* Delete Own Comment
* Comment Count
* Real-Time Comment Updates

### Follow System

* Follow User
* Unfollow User
* Followers List
* Following List

### Notifications

* Like Notifications
* Comment Notifications
* Follow Notifications
* Notification Center
* Mark As Read
* Push Notifications

### Search

* Search Users
* Debounced Search
* User Suggestions

### Saved Posts

* Save Post
* Remove Saved Post
* Saved Posts Screen

### Stories

* Create Story
* View Story
* Story Viewer List
* Auto Expire After 24 Hours

### Messaging

* One-to-One Chat
* Real-Time Messages
* Read Receipts
* Typing Indicators

### Explore

* Trending Posts
* Popular Creators
* Recommended Users

## AI Features

### AI Caption Generator

Generate post captions using an LLM.

### AI Hashtag Generator

Generate relevant hashtags based on image description.

### AI Comment Moderation

Detect toxic, spam, or abusive comments before publishing.

## Database Design

Tables:

* profiles
* posts
* post_media
* comments
* likes
* followers
* notifications
* saved_posts
* stories
* story_views
* conversations
* messages
* device_tokens
* hashtags
* post_hashtags

Use PostgreSQL foreign keys, indexes, and Row Level Security policies.

## Storage

Store all media inside Supabase Storage.

Buckets:

* profile-images
* post-images
* story-images
* chat-media

Generate signed URLs where appropriate.

## State Management

Use Zustand for:

* Auth State
* UI State
* Notification State

Use TanStack Query for:

* Server State
* Caching
* Pagination
* Optimistic Updates

## Folder Structure

src/

* app/
* components/
* features/

  * auth/
  * feed/
  * profile/
  * posts/
  * comments/
  * likes/
  * followers/
  * notifications/
  * messaging/
  * stories/
  * search/
* hooks/
* lib/
* services/
* store/
* types/
* utils/
* constants/

## Performance Requirements

* Image lazy loading
* Infinite pagination
* Optimized FlatLists
* Memoized components
* Query caching
* Optimistic updates
* Image compression before upload

## Security Requirements

* Clerk authentication
* Supabase RLS policies
* Secure storage for tokens
* Input validation using Zod
* Protected routes
* Ownership checks before updates/deletes

## UI Screens

Authentication:

* Login
* Register
* Forgot Password

Main:

* Home Feed
* Search
* Create Post
* Notifications
* Profile

Additional:

* Post Details
* Comments
* Followers
* Following
* Edit Profile
* Saved Posts
* Story Viewer
* Chat List
* Chat Screen
* Settings

## Development Process

Implement features in the following order:

1. Project Setup
2. Authentication
3. Database Schema
4. Profile Management
5. Feed
6. Post Creation
7. Likes
8. Comments
9. Follow System
10. Notifications
11. Search
12. Saved Posts
13. Stories
14. Messaging
15. AI Features
16. Performance Optimization
17. Testing
18. Production Deployment

## Deliverables

* Fully functional Expo application
* TypeScript throughout
* Reusable component library
* Supabase migrations
* Environment configuration
* Documentation
* README
* Production deployment guide
* Clean, maintainable codebase
