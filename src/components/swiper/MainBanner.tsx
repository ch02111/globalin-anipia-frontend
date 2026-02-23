import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import styles from "./MainBanner.module.css";
import { useNavigate } from "react-router";

type MainBannerProps = {
  items: Array<{
      animationId: number;
      title: string;
      imagePath: string;
      displayOrder: number;
  }>;
};
// 도저히 이건 tailwind로 할 자신이 없어서 module.css로 함...
export default function MainBanner({ items = [] }: MainBannerProps) {
  const nav = useNavigate();
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
    containScroll: "trimSnaps",
  });

  const [selected, setSelected] = useState(0);
  const [snapCount, setSnapCount] = useState(0);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollTo = useCallback((i: number) => emblaApi?.scrollTo(i), [emblaApi]);

  const moveToAnime = (id: number) => {
    if (items[selected].animationId === id) {
      nav(`/animation/${id}`)
    }
  }

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => setSelected(emblaApi.selectedScrollSnap());

    setSnapCount(emblaApi.scrollSnapList().length);
    onSelect();

    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", () => {
      setSnapCount(emblaApi.scrollSnapList().length);
      onSelect();
    });
  }, [emblaApi]);

  return (
    <section style={{ userSelect: 'none' }} className={styles.wrap}>
      <button className={`${styles.navBtn} ${styles.left}`} onClick={scrollPrev} aria-label="Prev">
        ‹
      </button>

      <div className={styles.viewport} ref={emblaRef}>
        <div className={styles.container}>
          {items.map((it, i) => (
            <div onClick={() => moveToAnime(it.animationId)} className={`${styles.slide} ${i === selected ? styles.selected : ""}`} key={it.animationId}>
              <div className={styles.card}>
                <div className={styles.media}>
                  {it.imagePath ? (
                    <img className={styles.img} src={import.meta.env.VITE_IMAGE_BASE_URL+it.imagePath+"?w=500"} alt={it.title ?? "banner"} />
                  ) : (
                    <div className={styles.placeholder}>
                      <div className={styles.iconBox}>
                        <span className={styles.icon}>🖼️</span>
                      </div>
                      <div className={styles.placeholderText}>イメージ</div>
                    </div>
                  )}
                </div>

                {i===0 ? <div className={styles.badge}>Top Pick</div> : null}
              </div>
            </div>
          ))}
        </div>
      </div>

      <button className={`${styles.navBtn} ${styles.right}`} onClick={scrollNext} aria-label="Next">
        ›
      </button>

      <div className={styles.dots}>
        {Array.from({ length: snapCount }).map((_, i) => (
          <button
            key={i}
            className={`${styles.dot} ${i === selected ? styles.dotActive : ""}`}
            onClick={() => scrollTo(i)}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
