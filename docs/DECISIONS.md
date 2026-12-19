# Technical Decisions

1. One repo with /client and /server.
   Why: one GitHub URL. Trade-off: some types are duplicated.
   
2. TypeScript, Next.js, shadcn/ui, Express, Mongoose.
   Why: catches errors early. Trade-off: slower to write at first.

3. Better Auth in Next.js; Express verifies the JWT with its public
   keys, then checks the user's role and active status.
   Trade-off: one extra database read per request.

4. Requests save the category name and price.
   Why: old requests don't change. Trade-off: duplicated data.

5. One function handles all status changes.
   Why: no skipped steps. Trade-off: more setup.

6. Money is stored as integer paisa.
   Why: no decimal errors. Trade-off: convert for display.

7. SSLCommerz, verified on the server.
   Why: supports local payment methods. Trade-off: IPN needs a public URL.

8. ImgBB, uploaded through Express.
   Why: the key stays secret. Trade-off: images pass through our server.

9. Vercel for both apps, MongoDB Atlas for the database.
   Why: easy deploys. Trade-off: must cache the database connection.

10. Operators are created by Express calling Better Auth's sign-up address,
   then setting the role to operator.
   Why: Better Auth hashes the password; all admin routes stay in Express.
   Trade-off: the client app must be running when an operator is created.