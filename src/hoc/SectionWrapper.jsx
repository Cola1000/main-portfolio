const SectionWrapper = (Component, idName) =>
  function HOC() {
    return (
      <section
        id={idName}
        className="relative mx-auto w-full max-w-[1240px] scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      >
        <Component />
      </section>
    );
  };

export default SectionWrapper;
