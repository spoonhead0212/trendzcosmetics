# SANITIZE HTTP

app.use(hpp({
    whitelist: [
        'price',
        'category',
        'ratingsQuantity',
        'ratingsAverage'
    ]
}));

The Solution
The HPP middleware automatically cleans up incoming URL parameters using two rules:

Default Rule (Sanitization): If a parameter appears multiple times in a URL, HPP strips away the duplicates and keeps only the last value. This guarantees that input fields remain predictable strings.

Whitelist Exceptions (Flexibility): Specific database fields are allowed to accept multiple values simultaneously so users can filter datasets using complex criteria (like price ranges or multi-select categories).

Key Configurations
Field Name	Allowed Behavior	Real-World Usage Example
category	Multiple values permitted	Selecting multiple categories at once (e.g., "Show products in Skin Care OR Hair Care").
price	Multiple values permitted	Applying range filters (e.g., "Find products with price ≥10 AND price ≤50").
ratingsQuantity	Multiple values permitted	Filtering products by minimum review counts (e.g., range thresholds).
ratingsAverage	Multiple values permitted	Searching products within specific rating thresholds (e.g., ratings ≥4.0).
Summary Checklist for Future Builds
Unlisted fields (e.g., sort, page, limit, name) will automatically be stripped down to a single value to protect the application.

Whitelisted fields are safe to accept arrays, enabling features like multi-select checkboxes and numerical range sliders on the frontend.


# NOSQL INJECTION

# NODEMON HARD RESTART
taskkill /f /im node.exe

200  → OK
201  → Created
204  → No Content

400  → Bad Request
401  → Not Authenticated
403  → Forbidden
404  → Not Found
405  → Method Not Allowed
409  → Conflict
422  → Validation problem
429  → Too Many Requests

500  → Internal Server Error
502  → Bad Gateway
503  → Service Unavailable
504  → Gateway Timeout

401 = "Who are you?"
403 = "I know who you are, but you're not allowed."
404 = "I can't find it."
429 = "You're sending too many requests."
500 = "Something went wrong on my server."