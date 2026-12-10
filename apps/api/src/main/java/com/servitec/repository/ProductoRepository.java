package com.servitec.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.servitec.model.Producto;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    @Query("select distinct p from Producto p join p.subcategoria s join s.categoria cat where p.stock > 0 and (:categoria is null or cat.name = :categoria) and (:subcategoria is null or s.name = :subcategoria) order by p.id asc")
    List<Producto> findPublico(@Param("categoria") String categoria, @Param("subcategoria") String subcategoria);

    /** Productos con stock, con categoría y subcategoría cargadas para recomendaciones. */
    @Query("""
            select distinct p from Producto p
            join fetch p.subcategoria s
            join fetch s.categoria cat
            where p.stock > 0
            order by p.stock desc, p.price desc
            """)
    List<Producto> findPublicosConCategoria();

    @Query("select distinct p from Producto p join p.subcategoria s join s.categoria cat where (:categoria is null or cat.name = :categoria) and (:subcategoria is null or s.name = :subcategoria) order by p.id asc")
    List<Producto> findAdmin(@Param("categoria") String categoria, @Param("subcategoria") String subcategoria);

    @Query("select coalesce(max(p.id), 0) from Producto p")
    long findMaxId();

    long countByStockGreaterThan(int stock);

    @Query("""
            select cat.name, count(p), sum(case when p.stock > 0 then 1 else 0 end)
            from Producto p join p.subcategoria s join s.categoria cat
            group by cat.name
            order by cat.name asc
            """)
    List<Object[]> resumenPorCategoria();

    @Query("select distinct p from Producto p join p.subcategoria s join s.categoria cat where p.stock > 0 and (:categoria is null or cat.name = :categoria) and (:subcategoria is null or s.name = :subcategoria) order by p.id asc")
    Page<Producto> findPublicoPaginado(@Param("categoria") String categoria, @Param("subcategoria") String subcategoria, Pageable pageable);
}