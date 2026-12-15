# MIDDLEWARE

| Your API request    | Usually calls                                | Middleware                                            |
| ------------------- | -------------------------------------------- | ----------------------------------------------------- |
| `POST /users`       | `Model.create()` / `new Model().save()`      | `pre('save')`, `post('save')`                         |
| `GET /users`        | `Model.find()`                               | `pre('find')`, `post('find')`                         |
| `GET /users/:id`    | `Model.findById()` / `findOne()`             | `pre(/^find/)`, `post(/^find/)`                       |
| `PATCH /users/:id`  | `findByIdAndUpdate()` / `findOneAndUpdate()` | `pre('findOneAndUpdate')`, `post('findOneAndUpdate')` |
| `DELETE /users/:id` | `findByIdAndDelete()` / `findOneAndDelete()` | `pre('findOneAndDelete')`, `post('findOneAndDelete')` |
| `DELETE /users`     | `deleteMany()`                               | `pre('deleteMany')`, `post('deleteMany')`             |

# PROTECT MIDDLEWARE DOCUMENTATION
1. The whole middleware
exports.protect = catchAsync(async (req, res, next) => {

    // 1. GET TOKEN AND CHECK IF IT'S THERE
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        token = req.headers.authorization.split(' ')[1];

    } else if (req.cookies.jwt) {
        token = req.cookies.jwt;
    }

    if (!token) {
        return next(
            new AppError(
                'You are not logged in! Please login to get access',
                401
            )
        );
    }

    // 2. VERIFY TOKEN
    const verifyToken = promisify(jwt.verify);

    const decoded = await verifyToken(
        token,
        process.env.JWT_SECRET
    );

    // 3. CHECK IF USER STILL EXISTS
    const currentUser = await User.findById(decoded.id);

    if (!currentUser) {
        return next(
            new AppError(
                'The user belonging to this token does not exist any longer',
                401
            )
        );
    }

    // 4. CHECK IF USER CHANGED PASSWORD
    if (currentUser.changedPasswordAfter(decoded.iat)) {
        return next(
            new AppError(
                'User recently changed password. Please login again',
                401
            )
        );
    }

    // 5. GRANT ACCESS
    req.user = currentUser;

    next();
});

Let's break it apart.

2. What is protect?
exports.protect = catchAsync(async (req, res, next) => {

You're creating a middleware called:

protect

You might use it in a route like:

router.get('/me', protect, getMe);

Express then does:

GET /me
   ↓
protect
   ↓
getMe

The purpose of protect is:

"Before you access this route,
prove that you're authenticated."
3. What are req, res, and next?

These are the three things Express gives your middleware.

(req, res, next)
req

The incoming request.

It contains things like:

req.body
req.params
req.query
req.headers
req.cookies
req.user

For example:

GET /api/v1/users/me
Authorization: Bearer eyJhbGci...

The information coming from the client is accessible through req.

res

The response you send back:

res.status(200).json(...)

or:

res.render(...)
next

This tells Express:

"I'm done. Continue to the next middleware/controller."

So:

next();

means:

protect
  ↓
next()
  ↓
getMe

Whereas:

return next(new AppError(...))

means:

protect
  ↓
something is wrong
  ↓
send error to error middleware
4. What is catchAsync?

You have:

catchAsync(async (req, res, next) => {

This is your own helper function, not something built into Express.

You've been using it throughout your controllers.

It probably looks roughly like:

const catchAsync = fn => {
    return (req, res, next) => {
        fn(req, res, next).catch(next);
    };
};

Its job is to catch errors from:

async

functions.

For example:

const protect = catchAsync(async (...) => {

    const decoded = await verifyToken(...);

});

If jwt.verify() throws an error because the token is invalid, catchAsync catches it and sends it to:

next(error)

instead of crashing the application.

5. Why async?

Because you're doing things like:

await verifyToken(...)

and:

await User.findById(...)

Those are asynchronous operations.

6. let token

Now:

let token;

You're creating a variable called token.

At this point:

token === undefined

You're going to try to find the token in two possible places.

Place 1:

The HTTP Authorization header.

Place 2:

A cookie.

7. Where can the JWT come from?

This is a really important part.

Your backend allows two ways of receiving the JWT:

Option A — Authorization header

Common for APIs/Postman/mobile apps:

Authorization: Bearer eyJhbGciOiJIUzI1Ni...
Option B — Cookie

Common for browser-rendered applications:

Cookie: jwt=eyJhbGciOiJIUzI1Ni...

Your code supports both.

8. req.headers.authorization

This:

req.headers.authorization

comes from the HTTP request.

If Postman sends:

Authorization: Bearer abc123

then:

req.headers.authorization

is approximately:

"Bearer abc123"
9. Why &&?

You have:

if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
)

This is asking two questions.

Question 1
req.headers.authorization

Does the Authorization header exist?

Question 2
req.headers.authorization.startsWith('Bearer')

Does it start with:

Bearer

So:

Authorization: Bearer abc123

✅ passes.

But:

Authorization: abc123

❌ doesn't pass.

10. Why Bearer?

JWTs are commonly sent using the Bearer authentication scheme.

The standard format is:

Authorization: Bearer TOKEN

For example:

Authorization: Bearer eyJhbGciOiJIUzI1NiIs...

The word:

Bearer

basically tells the server:

"The thing after this is the authentication token."

11. This is where you extract the actual token
token = req.headers.authorization.split(' ')[1];

Suppose:

req.headers.authorization

is:

"Bearer abc123"

Then:

.split(' ')

produces:

[
    "Bearer",
    "abc123"
]

Then:

[1]

gets:

"abc123"

So:

token = "abc123";

You have removed:

Bearer

and kept the actual JWT.

12. What about cookies?

If there isn't a Bearer token, you do:

else if (req.cookies.jwt) {
    token = req.cookies.jwt;
}

Remember your cookie-parser:

app.use(cookieParser());

It reads cookies and puts them into:

req.cookies

So if the browser sends:

Cookie: jwt=abc123

you can access it with:

req.cookies.jwt

Then:

token = req.cookies.jwt;
13. So your first section does this
let token;

if (Authorization header exists) {

    get token from Authorization header

} else if (JWT cookie exists) {

    get token from cookie
}

In plain English:

"Look for the JWT in the Authorization header. If it's not there, look for it in the cookie."

14. What if there is no token?

Then:

if (!token) {

means:

"After checking both places, I still don't have a token."

Then:

return next(
    new AppError(
        'You are not logged in! Please login to get access',
        401
    )
);

You send an authentication error.

401 means:

Unauthorized / authentication required.

And notice:

return next(...)

The return is important because you don't want the code below to continue.

You don't want to do:

No token
 ↓
send error
 ↓
BUT CONTINUE VERIFYING TOKEN ❌
15. Now we have a token

Suppose:

token = "eyJhbGciOiJIUzI1Ni..."

Now we need to ask:

"Is this token actually valid?"

That's what this does:

const verifyToken = promisify(jwt.verify);
16. Where does jwt come from?

Probably:

const jwt = require('jsonwebtoken');

This is the jsonwebtoken npm package.

You've used:

jwt.sign()

before.

Remember:

jwt.sign()

creates a JWT.

jwt.verify()

checks a JWT.

Think:

jwt.sign()
    ↓
CREATE token

jwt.verify()
    ↓
CHECK token
17. Why promisify?

jwt.verify normally uses a callback.

Something like:

jwt.verify(token, secret, (err, decoded) => {
    // ...
});

But you want to use:

await

So:

promisify(jwt.verify)

turns it into something you can await.

Then:

const decoded = await verifyToken(...)

works nicely.

18. What does verifyToken() receive?
const decoded = await verifyToken(
    token,
    process.env.JWT_SECRET
);

Two important things:

First:
token

The JWT we just extracted.

Second:
process.env.JWT_SECRET

Your secret key stored in your .env file.

For example:

JWT_SECRET=my-super-secret-key

When you created the JWT, you did something like:

jwt.sign(
    { id },
    process.env.JWT_SECRET
);

Now you're verifying it with the same secret.

19. What does verification actually check?

It checks whether the JWT is valid.

For example, if someone modifies the token:

Original:
eyJhbGciOiJIUzI1Ni...abc

Modified:
eyJhbGciOiJIUzI1Ni...xyz

The signature won't match.

jwt.verify() rejects it.

It also checks expiration if your JWT has an exp claim.

So:

await verifyToken(token, secret)

is basically asking:

"Was this JWT genuinely signed by my application and is it still valid?"

20. What is decoded?

If verification succeeds:

const decoded = await verifyToken(...)

you get the information stored inside the JWT.

Remember when you created it:

jwt.sign(
    { id },
    SECRET,
    ...
)

You put:

{ id }

inside it.

So after verification you might get:

decoded = {
    id: "64f123abc...",
    iat: 1750000000,
    exp: 1757776000
}

The important parts are:

decoded.id

→ which user?

and:

decoded.iat

→ when was this token created?

21. Now find the user
const currentUser = await User.findById(decoded.id);

This is your Mongoose query.

You're saying:

"Take the user ID from the JWT and find that user in MongoDB."

If:

decoded.id

is:

64abc123

Mongoose does:

User.findById('64abc123')

So now:

currentUser

contains the actual user document.

22. Why do we need to query MongoDB?

This is a very important security concept.

A valid JWT doesn't necessarily mean the user should still have access.

Imagine:

Monday:
John logs in
↓
JWT created
↓
JWT contains John’s ID

Tuesday:

John's account gets deleted

The JWT might still exist in John's browser.

So you don't just trust the token.

You verify the token and then check MongoDB:

User.findById(decoded.id)

If the user doesn't exist:

if (!currentUser)

you reject the request.

23. Password change check

Now:

if (currentUser.changedPasswordAfter(decoded.iat)) {

This is the method you previously created on your User schema.

It answers:

"Did this user change their password after this JWT was created?"

Why?

Imagine:

10:00
User logs in
↓
JWT created

11:00
User changes password

The old JWT still exists.

But you don't want that old JWT to continue working.

So:

currentUser.changedPasswordAfter(decoded.iat)

checks the JWT's creation time against:

currentUser.passwordChangedAt

If the password was changed after the token was created:

true

Then:

return next(
    new AppError(
        'User recently changed password. please login again',
        401
    )
);

The user must log in again.

24. Finally — grant access

If we've reached this point:

Token exists                  ✅
       ↓
JWT is valid                  ✅
       ↓
User exists                   ✅
       ↓
Password hasn't changed      ✅

Then:

req.user = currentUser;

This is very important.

You're adding the user to the request object.

Remember:

req

is an object representing the incoming request.

JavaScript lets you attach your own properties to it:

req.user = currentUser;

Now every middleware/controller after protect can access:

req.user
25. Why is req.user useful?

Imagine:

router.get(
    '/me',
    protect,
    getMe
);

protect does:

req.user = currentUser;

Then getMe can do:

exports.getMe = (req, res) => {

    console.log(req.user);

};

You don't have to query the database again.

protect already found the user.

26. Your cart code uses exactly this idea

You've previously written things like:

Cart.findOne({
    user: req.user?.id
})

Now you can see where:

req.user

comes from.

It's coming from your authentication middleware:

req.user = currentUser;

So the flow is:

POST /login
      ↓
User logs in
      ↓
JWT created
      ↓
JWT stored in cookie

Later:

GET /cart
      ↓
protect
      ↓
read JWT
      ↓
verify JWT
      ↓
get decoded.id
      ↓
User.findById(decoded.id)
      ↓
req.user = currentUser
      ↓
getCart controller
      ↓
Cart.findOne({ user: req.user.id })

That's how your cart knows which user's cart to retrieve.

27. Finally next()

At the bottom:

next();

means:

"Authentication succeeded. Let the next middleware/controller handle the request."

For example:

router.get(
    '/my-cart',
    protect,
    getCart
);

The flow is:

                    ┌── NO TOKEN ──→ 401 ❌
                    │
                    ├── INVALID JWT → 401 ❌
                    │
GET /my-cart → protect
                    ├── USER GONE → 401 ❌
                    │
                    ├── PASSWORD CHANGED → 401 ❌
                    │
                    └── EVERYTHING OK
                              ↓
                         req.user = user
                              ↓
                           next()
                              ↓
                          getCart
                              ↓
                       return cart ✅
The entire middleware in plain English

Your code is basically saying:

"Before allowing access to this protected route, find the user's JWT. It might be in the Authorization header or a cookie. If there isn't one, reject them. Verify the JWT using our secret. Get the user's ID from the decoded token and find that user in MongoDB. If the user no longer exists, reject them. If they changed their password after this token was created, reject them. Otherwise, put the user on req.user and let the next controller continue."

And this is the mental model I'd keep in your head:

                PROTECT
                   │
                   ▼
          Do I have a token?
             /          \
           NO            YES
           ↓              ↓
         401         Verify JWT
                          │
                          ▼
                   Is JWT valid?
                    /        \
                  NO          YES
                  ↓             ↓
                 401       Get user ID
                                │
                                ▼
                         Find user in DB
                           /       \
                         NO         YES
                         ↓           ↓
                        401     Password changed?
                                  /       \
                                YES        NO
                                ↓           ↓
                               401      req.user = user
                                            │
                                            ▼
                                          next()
                                            │
                                            ▼
                                       Controller

The biggest thing to understand is that protect is the bridge between the JWT and req.user. The JWT tells you who the user is (decoded.id), MongoDB gives you the actual user, and then req.user = currentUser makes that user available to everything that comes after the middleware.

# CREATE SEND TOKEN
1. The function itself
const createSendToken = (user, statusCode, res) => {

You're creating a normal JavaScript function.

It receives 3 things:

user
statusCode
res
user

This is the user document you got from MongoDB.

For example:

user = {
    _id: "64abc123",
    name: "John",
    email: "john@gmail.com",
    password: "mypassword"
}
statusCode

This is the HTTP status code you want to send.

You're calling it like:

createSendToken(user, 200, res)

So:

statusCode = 200

Meaning:

Successful request.

You could theoretically do:

createSendToken(user, 201, res)

and then it would send:

201 Created
res

This is Express's response object.

It comes from your controller:

exports.login = catchAsync(async (req, res, next) => {

Then you pass it here:

createSendToken(user, 200, res)

So createSendToken() can use:

res.cookie()

and:

res.status().json()
2. Create the JWT
const token = signToken(user._id)

This calls your signToken() function.

You probably have something like:

const signToken = id => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN
        }
    )
}

So:

signToken(user._id)

is basically saying:

"Create a JWT that belongs to this user."

If the user's ID is:

64abc123

the JWT contains information like:

{
    id: "64abc123",
    iat: ...,
    exp: ...
}

It gets cryptographically signed so your backend can later verify it.

3. Why are we putting the ID inside the token?

Because later, when the user makes another request:

GET /api/v1/cart

your protect middleware gets the token.

It does:

const decoded = await verifyToken(
    token,
    process.env.JWT_SECRET
);

And gets:

decoded.id

Then:

const currentUser = await User.findById(decoded.id);

So the relationship is:

LOGIN
  ↓
user._id
  ↓
signToken(user._id)
  ↓
JWT
  ↓
browser stores JWT

Later:

REQUEST
  ↓
JWT
  ↓
verify JWT
  ↓
decoded.id
  ↓
User.findById(decoded.id)
  ↓
req.user
4. Create cookie options

Now:

const cookieOptions = {

You're creating an object that tells Express how the cookie should behave.

You have:

expires: ...

and:

httpOnly: true
5. Understanding expires

This part looks scary:

expires: new Date(
    Date.now() +
    process.env.JWT_COOKIES_EXPIRES_IN *
    24 * 60 * 60 * 1000
)

Let's break it down.

Date.now()
Date.now()

gives you the current time in milliseconds.

For example, imagine:

Date.now() = 1750000000000
JWT_COOKIES_EXPIRES_IN

You probably have something in .env like:

JWT_COOKIES_EXPIRES_IN=90

Meaning:

90 days
Why:
24 * 60 * 60 * 1000

Because JavaScript works with milliseconds.

1 second = 1,000 ms

1 minute = 60 seconds

1 hour = 60 minutes

1 day = 24 hours

So:

24 × 60 × 60 × 1000

means:

milliseconds in 1 day

Therefore:

90 * 24 * 60 * 60 * 1000

means:

90 days converted to milliseconds.

Then:

Date.now() + 90 days

gives you a future date.

And:

new Date(...)

turns that number into an actual JavaScript Date object.

So:

expires: new Date(...)

means:

"Keep this cookie until this date."

6. httpOnly: true

This one is very important for security.

httpOnly: true

means:

JavaScript running in the browser cannot directly access this cookie.

So if you have:

document.cookie

the JWT cookie won't be available to normal client-side JavaScript.

But the browser can still automatically send the cookie with requests to your server.

That's useful because your JWT is protected from a lot of cookie-stealing scenarios involving injected JavaScript.

7. Production secure

Now:

if (process.env.NODE_ENV === 'production')
    cookieOptions.secure = true

You're saying:

"If this application is running in production, make the cookie secure."

secure: true means:

Only send this cookie over HTTPS.

So:

Development
http://localhost:1992

Cookie can work without HTTPS.

Production
https://mywebsite.com

Cookie is sent only over HTTPS.

This is why you commonly see:

if (process.env.NODE_ENV === 'production') {
    cookieOptions.secure = true;
}

Because your local development server might not have HTTPS.

8. Now actually create the cookie

This line:

res.cookie('jwt', token, cookieOptions)

is where Express actually tells the browser:

"Store this JWT as a cookie called jwt."

So the cookie looks conceptually like:

jwt = eyJhbGciOiJIUzI1Ni...

with settings like:

httpOnly
expires in 90 days
secure in production
9. Why res.cookie() doesn't send the response by itself

This is something we just discussed.

This:

res.cookie(...)

doesn't finish the HTTP request.

It adds a Set-Cookie header to the response.

Then:

res.status(...).json(...)

actually sends the response.

So this is perfectly fine:

res.cookie(...);

res.status(200).json(...);

You're not sending two responses.

You're preparing the response and then sending it.

10. Remove the password

Now:

user.password = undefined

This is extremely important.

Imagine your MongoDB user looked like:

{
    _id: "123",
    name: "John",
    email: "john@gmail.com",
    password: "hashed-password"
}

You don't want to send:

password: "hashed-password"

to the browser.

So:

user.password = undefined

makes it:

{
    _id: "123",
    name: "John",
    email: "john@gmail.com",
    password: undefined
}

Then when you JSON serialize it, the password won't be included.

Important:

The password isn't being deleted from MongoDB.

You're only changing the user object you're about to send in this response.

11. Send the response

Finally:

return res.status(statusCode).json({

Remember earlier:

createSendToken(user, 200, res)

So:

statusCode

is:

200

Therefore:

res.status(200)

Then:

.json(...)

sends the actual HTTP response.

12. Your response structure

You're sending:

{
    status: 'Success ✅',
    token,
    data: {
        user
    }
}

So the frontend receives something like:

{
    "status": "Success ✅",
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "data": {
        "user": {
            "_id": "64abc123",
            "name": "John",
            "email": "john@gmail.com"
        }
    }
}

Notice:

password

isn't there because you did:

user.password = undefined
13. The entire thing in plain English

Your function:

createSendToken(user, 200, res)

does this:

                  USER
                   ↓
              get user._id
                   ↓
             signToken()
                   ↓
                 JWT
                   ↓
       ┌───────────┴───────────┐
       ↓                       ↓
   Put JWT in              Send JWT in
   HTTP cookie             JSON response
       ↓                       ↓
   Browser stores it       Frontend receives it

And at the same time:

user.password
      ↓
undefined
      ↓
don't expose password
14. And this connects directly to protect

These two functions are basically partners.

createSendToken

Creates authentication:

LOGIN
 ↓
user._id
 ↓
JWT
 ↓
cookie
protect

Checks authentication:

REQUEST
 ↓
cookie
 ↓
JWT
 ↓
verify JWT
 ↓
decoded.id
 ↓
find user
 ↓
req.user
 ↓
next()

So remember this simple relationship:

        LOGIN                          PROTECTED REQUEST

user._id                              JWT from cookie
   ↓                                      ↓
signToken()                            verifyToken()
   ↓                                      ↓
JWT                                    decoded.id
   ↓                                      ↓
res.cookie()                          User.findById()
   ↓                                      ↓
browser stores JWT                    req.user = user
                                          ↓
                                       next()

createSendToken() creates the key. protect() checks the key and uses it to identify the user.