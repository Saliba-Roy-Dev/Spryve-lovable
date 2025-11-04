import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

type CategoryBanner = {
  id: string;
  logo_url: string;
  name: string | null;
  link: string | null;
};

const CategoryBanner = () => {
  const [categories, setCategories] = useState<CategoryBanner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data, error } = await supabase
          .from('banners')
          .select('id, logo_url, name, link')
          .eq('type', 'category')
          .eq('is_active', true)
          .order('priority', { ascending: true });

        if (error) {
          console.error("Error fetching category logos:", error);
          return;
        }

        if (data && data.length > 0) {
          setCategories(data);
        }
      } catch (error) {
        console.error("Failed to fetch category logos:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  if (loading || categories.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 bg-gradient-hero bg-clip-text text-transparent">
          Explore Ignitia
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-8 items-center justify-items-center">
          {categories.map((category) => {
            const content = (
              <div className="group relative w-full max-w-[160px] h-24 flex items-center justify-center p-4 rounded-lg bg-card border border-border transition-all duration-300 hover:scale-110 hover:shadow-glow hover:border-primary/50 cursor-pointer">
                <img
                  src={category.logo_url}
                  alt={category.name || "Category logo"}
                  className="max-w-full max-h-full object-contain transition-all duration-300 group-hover:brightness-110"
                />
                <div className="absolute inset-0 rounded-lg bg-primary/0 group-hover:bg-primary/5 transition-all duration-300" />
              </div>
            );

            if (category.link) {
              return (
                <Link key={category.id} to={category.link}>
                  {content}
                </Link>
              );
            }

            return <div key={category.id}>{content}</div>;
          })}
        </div>
      </div>
    </section>
  );
};

export default CategoryBanner;
