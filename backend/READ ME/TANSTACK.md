1. const { mutate, isPending, error } = useMutation({})
it is use to send data to the backend with the help of mutate(), isPending and isError

2. const { data: items, isPending, isError } = useQuery({})
used to fetch data from cache


# useQuery
1. Read data (GET)
2. Automatic on component mount (or when dependencies/keys change)
3. Maintains a global cache identified by a queryKey
4. Retries failed requests automatically by default
5. data, isPending, isError, refetch, isFetching

# useMutation
1. Create, update, or delete data (POST, PUT, PATCH, DELETE)
2. Manual (only runs when you explicitly invoke mutate())
3. No caching (does not store result history by key)
4. Does not auto-retry by default (to avoid duplicate side effects)
5. data, isPending, isError, mutate, mutateAsync

# When to Use Which?
1. Use useQuery when fetching data to read
Use useQuery whenever you need to fetch data for rendering UI without altering server state.

Examples: Fetching a list of products, retrieving user profile details, or getting paginated search results.

Why: You get built-in caching, background refetching, garbage collection, and automatic updates when query keys change.

TypeScript
const { data: products, isPending } = useQuery({
  queryKey: ["products", page],
  queryFn: () => fetchProducts(page),
});

2. Use useMutation when performing an action that changes data
Use useMutation when triggering side effects that modify data on the server.

Examples: Creating a new product, deleting a user, or submitting a form.

Why: It gives you imperative controls (mutate()), tracks loading/error states during submission, and allows you to invalidate or update the useQuery cache once the action finishes.

TypeScript
const { mutate, data: newProduct, isPending } = useMutation({
  mutationFn: (formData: ProductData) => createProduct(formData),
  onSuccess: (responseData) => {
    // responseData is the returned payload from backend
    console.log("Created item:", responseData);
    
    // Invalidate product queries to pull fresh data automatically
    queryClient.invalidateQueries({ queryKey: ["products"] });
  },
});



