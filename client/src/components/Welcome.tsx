interface WelcomeProps {
  welcomeText?: string | null;
}

export default function Welcome({ welcomeText }: WelcomeProps) {
  if (!welcomeText) {
    return null;
  }

  return (
    <section className="py-16 md:py-24 px-6 bg-muted/30">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="font-serif text-4xl md:text-5xl font-semibold text-foreground mb-8">
          Welcome
        </h2>
        <p className="text-lg text-muted-foreground leading-relaxed whitespace-pre-wrap">
          {welcomeText}
        </p>
      </div>
    </section>
  );
}
