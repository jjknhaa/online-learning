import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

const isPublicRoute = createRouteMatcher([
  '/',             // <--- ADDED THIS: The home page is now public
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/(.*)'
])

export default clerkMiddleware(async (auth, req) => {
  // Now, if they visit '/', the code will skip auth.protect()
  if (!isPublicRoute(req)) {
    await auth.protect()
  }
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}