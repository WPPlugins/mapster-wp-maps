<?php
  class Mapster_Wordpress_Maps_Admin_API {

    // Only used in plugin development, not live EVER
    public function mapster_wp_maps_get_initial_params() {
        register_rest_route('mapster-wp-maps', 'params', array(
            'methods'   => 'GET',
            'callback'  => 'mapster_wp_maps_get_params',
            'permission_callback' => function(){
                return true; // open to public
            },
        ));

        function mapster_wp_maps_get_params() {

            $resp = array(
                'logged_in' => is_user_logged_in(),
                'nonce'     => wp_create_nonce('wp_rest'),
                'mapbox_access_token' => esc_html(get_option( 'mapbox_access_token' )),
                'display_name'  => esc_attr( get_bloginfo( 'name', 'display' ) ),
            );

            return $resp;
        }
    }

    public function mapster_wp_maps_get_map() {
        register_rest_route('mapster-wp-maps', 'map', array(
            'methods'   => 'GET',
            'callback'  => 'mapster_wp_maps_get_single',
            'permission_callback' => function(){
                return true; // open to public
            },
        ));

        function mapster_wp_maps_get_single($params) {

            $post_id = intval($params['map_id']);

            $resp = get_post($post_id);
            $resp->post_meta = array(
              'map_type' => get_post_meta($resp->ID, 'mapster_map_type', true),
              'settings' => get_post_meta($resp->ID, 'mapster_settings', true),
              'features' => get_post_meta($resp->ID, 'mapster_features', true),
              'controls' => get_post_meta($resp->ID, 'mapster_controls', true),
              'popups' => get_post_meta($resp->ID, 'mapster_popups', true)
            );

            ob_get_clean();

            return array(
              'map' => $resp
            );
        }
    }

    public function mapster_wp_maps_get_maps() {
        register_rest_route('mapster-wp-maps', 'maps', array(
            'methods'   => 'GET',
            'callback'  => 'mapster_wp_maps_get_list',
            'permission_callback' => function(){
                return true; // open to public
            },
        ));

        function mapster_wp_maps_get_list($params) {

            $offset = $params['page'] ? intval($params['page'])-1 : 0;

            $query = array(
              "post_type" => "mapster-wp-maps",
              'numberposts' => 10,
              'offset' => $offset * 10
            );

            $resp = get_posts($query);
            foreach($resp as $post) {
              $post->post_meta = array(
                'map_type' => get_post_meta($post->ID, 'mapster_map_type', true),
                'settings' => get_post_meta($post->ID, 'mapster_settings', true),
                'features' => get_post_meta($post->ID, 'mapster_features', true),
                'controls' => get_post_meta($post->ID, 'mapster_controls', true),
                'popups' => get_post_meta($post->ID, 'mapster_popups', true)
              );
            }

            ob_get_clean();

            return array(
              'maps' => $resp,
              'count' => wp_count_posts("mapster-wp-maps")->publish
            );
        }
    }

    public function mapster_wp_maps_add_map() {
        register_rest_route('mapster-wp-maps', 'add', array(
            'methods'   => 'POST',
            'callback'  => 'mapster_wp_maps_add',
            'permission_callback' => function($request){
                if (in_array($_SERVER['REMOTE_ADDR'], array('127.0.0.1', '::1'))) { return true; }
                return is_user_logged_in();
            },
        ));

        function mapster_wp_maps_add($request) {

            $params = $request->get_params();

            $post_id = wp_insert_post(array(
              "post_title" => $params['title'],
              "post_type" => "mapster-wp-maps",
              "post_content" => "",
              "post_status" => "publish"
            ));

            update_post_meta($post_id, 'mapster_map_type', $params['map_type']);
            update_post_meta($post_id, 'mapster_settings', false);
            update_post_meta($post_id, 'mapster_features', false);
            update_post_meta($post_id, 'mapster_controls', false);
            update_post_meta($post_id, 'mapster_popups', false);

            $resp = get_post($post_id);
            $resp->post_meta = array(
              'map_type' => get_post_meta($post_id, 'mapster_map_type', true),
              'settings' => get_post_meta($post_id, 'mapster_settings', true),
              'features' => get_post_meta($post_id, 'mapster_features', true),
              'controls' => get_post_meta($post_id, 'mapster_controls', true),
              'popups' => get_post_meta($post_id, 'mapster_popups', true)
            );

            ob_get_clean();

            return array(
              'map' => $resp
            );
        }
    }

    public function mapster_wp_maps_save_map() {
        register_rest_route('mapster-wp-maps', 'save', array(
            'methods'   => 'POST',
            'callback'  => 'mapster_wp_maps_save',
            'permission_callback' => function(){
                if (in_array($_SERVER['REMOTE_ADDR'], array('127.0.0.1', '::1'))) { return true; }
                return is_user_logged_in();
            },
        ));

        function mapster_wp_maps_save($request) {

            $params = $request->get_params();

            wp_update_post(array(
              'ID' => $params['post_id'],
              'post_title' => $params['title']
            ));
            update_post_meta($params['post_id'], 'mapster_settings', $params['settings']);
            update_post_meta($params['post_id'], 'mapster_features', $params['features']);
            update_post_meta($params['post_id'], 'mapster_controls', $params['controls']);
            update_post_meta($params['post_id'], 'mapster_popups', $params['popups']);

            $resp = get_post($params['post_id']);
            $resp->post_meta = array(
              'map_type' => get_post_meta($params['post_id'], 'mapster_map_type', true),
              'settings' => get_post_meta($params['post_id'], 'mapster_settings', true),
              'features' => get_post_meta($params['post_id'], 'mapster_features', true),
              'controls' => get_post_meta($params['post_id'], 'mapster_controls', true),
              'popups' => get_post_meta($params['post_id'], 'mapster_popups', true)
            );

            ob_get_clean();

            return array(
              'map' => $resp
            );
        }
    }

    public function mapster_wp_maps_delete_map() {
        register_rest_route('mapster-wp-maps', 'delete', array(
            'methods'   => 'POST',
            'callback'  => 'mapster_wp_maps_delete',
            'permission_callback' => function(){
                if (in_array($_SERVER['REMOTE_ADDR'], array('127.0.0.1', '::1'))) { return true; }
                return is_user_logged_in();
            },
        ));

        function mapster_wp_maps_delete($request) {

            $params = $request->get_params();

            wp_delete_post($params['post_id']);

            ob_get_clean();

            return array(
              'map' => $params['post_id']
            );
        }
    }
}

?>
