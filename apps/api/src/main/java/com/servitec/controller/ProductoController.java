package com.servitec.controller;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.validation.annotation.Validated;
import org.springframework.data.web.PageableDefault;

import com.servitec.dto.MensajeResponse;
import com.servitec.dto.producto.CategoriasResponse;
import com.servitec.dto.producto.ProductoDto;
import com.servitec.dto.producto.ProductoRequest;
import com.servitec.dto.producto.ProductoResponse;
import jakarta.validation.Valid;
import com.servitec.exception.ApiException;
import com.servitec.service.ProductoService;

@RestController
@RequestMapping("/api")
public class ProductoController {

    private final ProductoService productoService;

    public ProductoController(ProductoService productoService) {
        this.productoService = productoService;
    }

    @GetMapping("/categorias")
    public CategoriasResponse categorias() {
        return productoService.categorias();
    }

    @GetMapping("/productos")
    public Page<ProductoDto> publicos(@PageableDefault(page = 0, size = 50) Pageable pageable,
                                      @RequestParam(required = false) String categoria,
                                      @RequestParam(required = false) String subcategoria) {
        return productoService.publicosPaginado(categoria, subcategoria, pageable);
    }

    @GetMapping("/productos/admin")
    public List<ProductoDto> admin(@RequestParam(required = false) String categoria,
                                   @RequestParam(required = false) String subcategoria) {
        return productoService.admin(categoria, subcategoria);
    }

    @PostMapping("/productos")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductoResponse crear(@Valid @RequestBody ProductoRequest request) {
        return productoService.crear(request);
    }

    @PutMapping("/productos/{id}")
    public ProductoResponse actualizar(@PathVariable Long id, @Valid @RequestBody ProductoRequest request) {
        return productoService.actualizar(id, request);
    }

    @DeleteMapping("/productos/{id}")
    public MensajeResponse eliminar(@PathVariable Long id) {
        productoService.eliminar(id);
        return new MensajeResponse("Producto eliminado con éxito");
    }
}