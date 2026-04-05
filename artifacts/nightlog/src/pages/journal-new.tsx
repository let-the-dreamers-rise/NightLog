import { Layout } from "@/components/layout";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateDream } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(5, "Write a bit more about your dream"),
  dreamedAt: z.string(),
  mood: z.string().optional(),
  lucid: z.boolean().default(false),
});

export default function JournalNew() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      content: "",
      dreamedAt: format(new Date(), "yyyy-MM-dd"),
      mood: "",
      lucid: false,
    },
  });

  const createDream = useCreateDream();

  function onSubmit(values: z.infer<typeof formSchema>) {
    createDream.mutate(
      { data: values },
      {
        onSuccess: (dream) => {
          toast({ title: "Dream recorded successfully" });
          setLocation(`/journal/${dream.id}`);
        },
        onError: () => {
          toast({ title: "Failed to record dream", variant: "destructive" });
        }
      }
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-serif font-medium tracking-tight mb-8 text-foreground">Record a Dream</h1>
        
        <div className="bg-card/30 border border-white/5 rounded-2xl p-6 md:p-8 backdrop-blur-sm">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Give your dream a name..." className="bg-background/50 border-white/10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>The Dream</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="I was walking through a flooded city, but the water was warm..." 
                        className="min-h-[200px] resize-y bg-background/50 border-white/10" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="dreamedAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date</FormLabel>
                      <FormControl>
                        <Input type="date" className="bg-background/50 border-white/10" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="mood"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary Mood</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background/50 border-white/10">
                            <SelectValue placeholder="How did you feel?" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="neutral">Neutral</SelectItem>
                          <SelectItem value="happy">Happy</SelectItem>
                          <SelectItem value="anxious">Anxious</SelectItem>
                          <SelectItem value="sad">Sad</SelectItem>
                          <SelectItem value="peaceful">Peaceful</SelectItem>
                          <SelectItem value="terrified">Terrified</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="lucid"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border border-white/5 bg-background/30 p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Lucid Dream</FormLabel>
                      <div className="text-sm text-muted-foreground">
                        Were you aware that you were dreaming?
                      </div>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full bg-primary/90 text-white hover:bg-primary h-12 text-base"
                disabled={createDream.isPending}
              >
                {createDream.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Entry
              </Button>

            </form>
          </Form>
        </div>
      </div>
    </Layout>
  );
}