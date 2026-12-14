# Darulang website on Vercel

Files
- index.html : the whole website (opens at "/")
- api/signup.js : sign-up form handler (Vercel serverless function)

Deploy (pick one)
A. GitHub: put this folder in a GitHub repo, then on vercel.com choose Add New > Project, import the repo, leave the framework as "Other", and press Deploy.
B. Command line: install Node.js, run `npm i -g vercel`, open a terminal in this folder, run `vercel` and follow the prompts, then `vercel --prod`.

Add the Task 3 chatbot (your groupmate sends you ONE of these from Chatbase)
1. Iframe link: open index.html, put the src="..." value in CHATBOT_IFRAME_URL near the top of the script. The chat fills the Dara window on the Chat page and the "Chat with Dara" button leads to it.
2. Bubble script: paste Chatbase's <script> at the spot marked "CHATBOT BUBBLE" just before </body>, then set CHATBOT_BUBBLE=true. Chatbase's own bubble appears on every page and our Chat button hides.
Then open the live site and check the chat works.

Make the sign-up form work
1. Create a free Brevo account, make a contact list and note its number.
2. In Vercel: Project > Settings > Environment Variables, add BREVO_API_KEY and BREVO_LIST_ID (optional: NOTIFY_EMAIL and SENDER_EMAIL to get the website message by email).
3. Redeploy, submit the form on the live site and check the contact appears in Brevo.
Until this is set up, the form tells visitors it is in demo mode and nothing is stored.

Images
Put your AI-generated photos in the images folder, named hero.jpg, f1.jpg, f2.jpg, f3.jpg and p1.jpg to p44.jpg. Then open index.html and set IMG_DIR to "images/". Any photo that is missing falls back to the drawn illustration, so you can add them a few at a time.

Welcome pop-up: shows once, on a visitor's first visit (remembered in the browser). To see it again, use the "Drop alerts" link in the footer or clear the site data.

Note: the AI photo check and the AI stylist run entirely inside the page (image analysis and rules in index.html), so they work on Vercel, GitHub Pages or any host with no server and no Claude. The sign-up form only stores entries on Vercel (GitHub Pages cannot run api/signup.js).

## Added in this version
- Promo video: darulang-promo.mp4 + poster.jpg (home page "Watch" section, labelled as AI-created).
- Dara chatbot: Voiceflow widget is loaded on every page (CHATBOT_BUBBLE=true); the Chat page has an "Open chat" button.
- Email sign-up: /api/signup -> Brevo. Set BREVO_API_KEY and BREVO_LIST_ID in Vercel > Settings > Environment Variables (never put the key in the code).
- AI photo check: runs in the browser (rule-based). Not a trained vision model.
