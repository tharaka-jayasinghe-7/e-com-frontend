import { useState, useEffect } from "react";

// Custom hook for API calls with loading and error handling
export const useApi = (apiFunction, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async (...args) => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiFunction(...args);
      setData(result);
    } catch (err) {
      setError(err.message || "An error occurred");
      console.error("API Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, dependencies);

  const refetch = () => fetchData();

  return { data, loading, error, refetch };
};

// Specialized hooks for common use cases
export const useProducts = () => {
  return useApi(() =>
    import("../services/api").then(({ productApi }) =>
      productApi.getAllProducts()
    )
  );
};

export const useProduct = (id) => {
  return useApi(
    () =>
      import("../services/api").then(({ productApi }) =>
        productApi.getProductById(id)
      ),
    [id]
  );
};

export const useCategories = () => {
  return useApi(() =>
    import("../services/api").then(({ productApi }) =>
      productApi.getCategories()
    )
  );
};

export const useCategoriesWithDetails = () => {
  return useApi(() =>
    import("../services/api").then(({ productApi }) =>
      productApi.getCategoriesWithDetails()
    )
  );
};

export const useFeaturedProducts = () => {
  return useApi(() =>
    import("../services/api").then(({ productApi }) =>
      productApi.getFeaturedProducts()
    )
  );
};

export const useNewProducts = () => {
  return useApi(() =>
    import("../services/api").then(({ productApi }) =>
      productApi.getNewProducts()
    )
  );
};

export const useProductsByCategory = (category) => {
  return useApi(
    () =>
      import("../services/api").then(({ productApi }) =>
        productApi.getProductsByCategory(category)
      ),
    [category]
  );
};

export const useSearchProducts = (searchTerm) => {
  return useApi(
    () =>
      import("../services/api").then(({ productApi }) =>
        productApi.searchProducts(searchTerm)
      ),
    [searchTerm]
  );
};
