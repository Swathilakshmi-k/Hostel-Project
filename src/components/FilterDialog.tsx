import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Filter } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

interface FilterDialogProps {
  students: any[];
  onFilterChange: (filters: FilterState) => void;
}

export interface FilterState {
  batch: string[];
  branch: string[];
  year: string[];
  institution_name: string[];
}

export const FilterDialog = ({ students, onFilterChange }: FilterDialogProps) => {
  const [open, setOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<keyof FilterState>("batch");
  const [filters, setFilters] = useState<FilterState>({
    batch: [],
    branch: [],
    year: [],
    institution_name: []
  });

  const categories = [
    { key: "batch" as const, label: "Batch" },
    { key: "branch" as const, label: "Branch" },
    { key: "year" as const, label: "Year" },
    { key: "institution_name" as const, label: "Institution Name" }
  ];

  const getUniqueValues = (key: keyof FilterState) => {
    const values = students.map(s => s[key]).filter(v => v);
    return [...new Set(values)].sort();
  };

  const handleCheckboxChange = (category: keyof FilterState, value: string, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      [category]: checked 
        ? [...prev[category], value]
        : prev[category].filter(v => v !== value)
    }));
  };

  const handleApply = () => {
    onFilterChange(filters);
    setOpen(false);
  };

  const handleClear = () => {
    const clearedFilters: FilterState = {
      batch: [],
      branch: [],
      year: [],
      institution_name: []
    };
    setFilters(clearedFilters);
    onFilterChange(clearedFilters);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon">
          <Filter className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Filter Students</DialogTitle>
        </DialogHeader>
        <div className="flex gap-4 h-[400px]">
          <div className="w-1/3 border-r pr-4">
            <ScrollArea className="h-full">
              <div className="space-y-2">
                {categories.map(cat => (
                  <Button
                    key={cat.key}
                    variant={selectedCategory === cat.key ? "secondary" : "ghost"}
                    className="w-full justify-start"
                    onClick={() => setSelectedCategory(cat.key)}
                  >
                    {cat.label}
                  </Button>
                ))}
              </div>
            </ScrollArea>
          </div>
          <div className="flex-1">
            <ScrollArea className="h-full">
              <div className="space-y-3">
                {getUniqueValues(selectedCategory).map(value => (
                  <div key={value} className="flex items-center space-x-2">
                    <Checkbox
                      id={`${selectedCategory}-${value}`}
                      checked={filters[selectedCategory].includes(value)}
                      onCheckedChange={(checked) => 
                        handleCheckboxChange(selectedCategory, value, checked as boolean)
                      }
                    />
                    <label
                      htmlFor={`${selectedCategory}-${value}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {value}
                    </label>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={handleClear}>
            Clear Filters
          </Button>
          <Button onClick={handleApply}>
            Apply
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
